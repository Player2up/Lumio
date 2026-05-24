import { Router } from 'express'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'
import { invalidateStoreCache } from './feed.js'

const router     = Router()
const __dirname  = dirname(fileURLToPath(import.meta.url))
const STORE_PATH = resolve(__dirname, '../data/lessons.json')

const VALID_CATEGORIES = [
  'Science', 'History', 'Math', 'Tech & AI',
  'Philosophy', 'Psychology', 'Economics',
]
const VALID_BG = [
  'molecular', 'geometric', 'circuit',
  'aged-paper', 'concentric', 'particle', 'wave',
]

router.post('/import', (req, res) => {
  const { lessons: incoming } = req.body

  if (!Array.isArray(incoming) || incoming.length === 0) {
    return res.status(400).json({ error: 'lessons array is required and must not be empty' })
  }

  // Validate — title, hook, script, category are mandatory
  const valid = incoming.filter(l =>
    l.title?.trim() && l.hook?.trim() && l.script?.trim() && l.category?.trim()
  )

  if (valid.length === 0) {
    return res.status(400).json({
      error: 'No valid lessons. Each lesson needs: title, hook, script, category',
    })
  }

  // Normalise + stamp each lesson
  const now = new Date().toISOString()
  const stamped = valid.map((l, i) => ({
    id:               `csv-${Date.now()}-${i}`,
    createdAt:        now,
    title:            l.title.trim(),
    hook:             l.hook.trim(),
    script:           l.script.trim(),
    category:         VALID_CATEGORIES.includes(l.category) ? l.category : 'Science',
    difficulty:       l.difficulty?.trim() || 'Intermediate',
    background_style: VALID_BG.includes(l.background_style) ? l.background_style : 'molecular',
    keywords:         Array.isArray(l.keywords)
                        ? l.keywords
                        : (l.keywords || '').split(';').map(s => s.trim()).filter(Boolean),
    fun_fact:         l.fun_fact?.trim()  || '',
    extended:         l.extended?.trim()  || '',
    follow_up_topics: Array.isArray(l.follow_up_topics)
                        ? l.follow_up_topics
                        : (l.follow_up_topics || '').split(';').map(s => s.trim()).filter(Boolean),
    visual_cues:      Array.isArray(l.visual_cues)
                        ? l.visual_cues
                        : (l.visual_cues || '').split(';').map(s => s.trim()).filter(Boolean),
  }))

  // Load existing store
  let store = { lessons: [] }
  if (existsSync(STORE_PATH)) {
    try { store = JSON.parse(readFileSync(STORE_PATH, 'utf8')) } catch {}
  }

  // Skip exact duplicates (same title + hook)
  const existingKeys = new Set(store.lessons.map(l => `${l.title}|${l.hook}`))
  const fresh   = stamped.filter(l => !existingKeys.has(`${l.title}|${l.hook}`))
  const skipped = stamped.length - fresh.length

  if (fresh.length === 0) {
    return res.json({ added: 0, skipped, total: store.lessons.length, message: 'All lessons already exist' })
  }

  store.lessons = [...store.lessons, ...fresh]
  mkdirSync(dirname(STORE_PATH), { recursive: true })
  writeFileSync(STORE_PATH, JSON.stringify(store, null, 2))

  // Bust the in-memory cache so the next /feed request picks up the new lessons
  invalidateStoreCache()

  res.json({ added: fresh.length, skipped, total: store.lessons.length })
})

export default router
