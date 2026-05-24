import { Router } from 'express'
import { readFileSync, existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'
import Anthropic from '@anthropic-ai/sdk'

const router     = Router()
const __dirname  = dirname(fileURLToPath(import.meta.url))
const STORE_PATH = resolve(__dirname, '../data/lessons.json')

// ── Helpers ──────────────────────────────────────────────────────────────────

let _storeCache = null

function loadStore() {
  if (_storeCache) return _storeCache
  if (!existsSync(STORE_PATH)) return { lessons: [] }
  try {
    _storeCache = JSON.parse(readFileSync(STORE_PATH, 'utf8'))
    return _storeCache
  } catch {
    return { lessons: [] }
  }
}

export function invalidateStoreCache() { _storeCache = null }

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Live-generation fallback if store is empty or exhausted
let _client = null
const getClient = () => {
  if (!_client) _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  return _client
}

const CATEGORIES = ['Science', 'History', 'Math', 'Tech & AI', 'Philosophy', 'Psychology', 'Economics']

const SYSTEM_PROMPT = `You are a world-class microlearning content creator for a premium educational app. Your lessons are used by curious adults who want to learn something genuine and surprising in 30 seconds.
Rules:
- The spoken script must be 60–75 words (readable aloud in ~30 seconds)
- The hook must make someone stop scrolling immediately
- Be accurate, specific, use real terminology
- End with the most memorable or surprising fact you can
- Never be generic. Every lesson should feel like a revelation.
Respond ONLY with valid JSON:
{"title":"max 6 words","hook":"1 sentence max 20 words","script":"60-75 words","visual_cues":["3-4 strings"],"keywords":["4-6 terms"],"fun_fact":"1-2 sentences","extended":"~200 words","follow_up_topics":["3 strings"],"difficulty":"as requested","category":"as requested","background_style":"molecular|geometric|circuit|aged-paper|concentric|particle|wave"}`

async function generateLive(category, difficulty = 'intermediate') {
  const msg = await getClient().messages.create({
    model:      'claude-sonnet-4-5',
    max_tokens: 1024,
    system:     SYSTEM_PROMPT,
    messages:   [{ role: 'user', content: `Category: ${category}\nDifficulty: ${difficulty}` }],
  })
  const raw    = msg.content[0].text.trim()
  const text   = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
  const lesson = JSON.parse(text)
  lesson.id        = `live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  lesson.createdAt = new Date().toISOString()
  return lesson
}

// ── Categories ────────────────────────────────────────────────────────────────

router.get('/categories', (_req, res) => {
  const store = loadStore()
  const cats  = [...new Set(store.lessons.map(l => l.category).filter(Boolean))].sort()
  res.json({ categories: cats })
})

// ── Route ─────────────────────────────────────────────────────────────────────

router.post('/feed', async (req, res) => {
  const {
    seenIds   = [],
    lastVisit = null,   // ISO string — null means brand new user
    category  = null,
    count     = 3,
    noLive    = false,  // when true, skip Anthropic live-generation entirely
  } = req.body

  const store   = loadStore()
  const seenSet = new Set(seenIds)

  // Filter by category, then remove already-seen lessons
  let pool = store.lessons
  if (category) pool = pool.filter(l => l.category === category)
  const unseen = pool.filter(l => !seenSet.has(l.id))

  // ── Daily Featured ────────────────────────────────────────────────────────
  // Pick one lesson per calendar day from the unseen pool (falls back to full pool)
  const todayStr   = new Date().toISOString().slice(0, 10)   // "2026-05-24"
  const dayHash    = todayStr.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  const featPool   = unseen.length > 0 ? unseen : pool
  const featSource = featPool.length > 0 ? featPool[dayHash % featPool.length] : null
  const featured   = featSource ? { ...featSource, featured: true } : null

  // ── Split into priority buckets ───────────────────────────────────────────
  // NEW  → added since the user's last visit  (shown first)
  // OLD  → existed before last visit, not yet seen
  // For brand-new users (lastVisit = null), all lessons go into OLD
  // so they get the full pool in random order
  let newBucket = []
  let oldBucket = unseen

  if (lastVisit) {
    const cutoff = new Date(lastVisit)
    newBucket = unseen.filter(l => new Date(l.createdAt) > cutoff)
    oldBucket = unseen.filter(l => new Date(l.createdAt) <= cutoff)
  }

  // Tag new-bucket lessons so the client can show a "New" badge
  const taggedNew = newBucket.map(l => ({ ...l, isNew: true }))

  // Shuffle each bucket independently, then combine: NEW first, excluding featured
  const featId     = featured?.id
  const rest       = [
    ...shuffle(taggedNew).filter(l => l.id !== featId),
    ...shuffle(oldBucket).filter(l => l.id !== featId),
  ]

  // Featured always leads; fill remaining slots from rest
  const candidates = featured ? [featured, ...rest] : rest
  const fromStore  = candidates.slice(0, count)

  // ── Fill any shortfall with live generation ───────────────────────────────
  const needed = noLive ? 0 : count - fromStore.length
  const live   = []

  if (needed > 0) {
    const cats = category
      ? Array(needed).fill(category)
      : shuffle(CATEGORIES).slice(0, needed)

    await Promise.allSettled(
      cats.map(cat =>
        generateLive(cat).then(l => live.push(l)).catch(() => {})
      )
    )
  }

  const lessons = [...fromStore, ...live]

  res.json({
    lessons,
    meta: {
      fromStore:    fromStore.length,
      fromLive:     live.length,
      storeTotal:   pool.length,
      unseenTotal:  unseen.length,
      newSinceLast: newBucket.length,
      featured:     featured?.id ?? null,
    },
  })
})

export default router
