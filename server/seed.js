/**
 * Tokken Seed Script
 * Generates lessons and saves them to server/data/lessons.json
 *
 * Usage:
 *   node server/seed.js              → 4 lessons per category (28 total)
 *   node server/seed.js --count=10   → 10 per category (70 total)
 */

import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import dotenv from 'dotenv'
import Anthropic from '@anthropic-ai/sdk'

const __dirname = dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: resolve(__dirname, '../.env'), override: true })

const STORE_PATH = resolve(__dirname, 'data/lessons.json')
const client     = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const CATEGORIES   = ['Science', 'History', 'Math', 'Tech & AI', 'Philosophy', 'Psychology', 'Economics']
const DIFFICULTIES = ['beginner', 'intermediate', 'advanced']
const STYLES       = ['curious narrator', 'fast facts', 'surprising twist', 'question-led']

const SYSTEM_PROMPT = `You are a world-class microlearning content creator for a premium educational app. Your lessons are used by curious adults who want to learn something genuine and surprising in 30 seconds.

Rules:
- The spoken script must be 60–75 words (readable aloud in ~30 seconds)
- The hook must make someone stop scrolling immediately — surprising, counterintuitive, or emotionally resonant
- Avoid dumbing things down — be accurate, be specific, use real terminology
- End with the most memorable or surprising fact you can
- Never be generic. Every lesson should feel like a revelation.

Respond ONLY with valid JSON — no markdown, no backticks, no explanation:
{
  "title": "max 6 words, punchy",
  "hook": "1 electrifying sentence, max 20 words",
  "script": "full 60-75 word spoken script including the hook",
  "visual_cues": ["3-4 short visual direction strings"],
  "keywords": ["4-6 key terms"],
  "fun_fact": "1-2 sentence bonus fact not in the main script",
  "extended": "~200 word deeper explanation for the Go Deeper modal",
  "follow_up_topics": ["3 related topic suggestions as short strings"],
  "difficulty": "as requested",
  "category": "as requested",
  "background_style": "one of: molecular | geometric | circuit | aged-paper | concentric | particle | wave"
}`

// ── Helpers ─────────────────────────────────────────────────────────────────

function loadStore() {
  if (!existsSync(STORE_PATH)) return { lessons: [] }
  try { return JSON.parse(readFileSync(STORE_PATH, 'utf8')) }
  catch { return { lessons: [] } }
}

function saveStore(store) {
  writeFileSync(STORE_PATH, JSON.stringify(store, null, 2))
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }

function uniqueId() { return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` }

function parseArg(flag, fallback) {
  const match = process.argv.find(a => a.startsWith(`--${flag}=`))
  return match ? parseInt(match.split('=')[1], 10) : fallback
}

async function generate(category, difficulty, style, existingTitles) {
  const prompt = [
    `Category: ${category}`,
    `Difficulty: ${difficulty}`,
    `Style: ${style}`,
    existingTitles.length
      ? `These topics are already covered — pick something different: ${existingTitles.slice(-15).join(', ')}`
      : '',
  ].filter(Boolean).join('\n')

  const msg = await client.messages.create({
    model:      'claude-sonnet-4-5',
    max_tokens: 1024,
    system:     SYSTEM_PROMPT,
    messages:   [{ role: 'user', content: prompt }],
  })

  const raw  = msg.content[0].text.trim()
  const text = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
  return JSON.parse(text)
}

// ── Main ─────────────────────────────────────────────────────────────────────

const PER_CATEGORY = parseArg('count', 4)
const TOTAL        = CATEGORIES.length * PER_CATEGORY

console.log(`\n🌱  Tokken Seed Script`)
console.log(`   Generating ${PER_CATEGORY} lessons × ${CATEGORIES.length} categories = ${TOTAL} lessons`)
console.log(`   Store: ${STORE_PATH}\n`)

const store = loadStore()
const existingTitles = store.lessons.map(l => l.title)
let generated = 0
let failed    = 0

for (const category of CATEGORIES) {
  console.log(`\n  📚  ${category}`)

  for (let i = 0; i < PER_CATEGORY; i++) {
    const difficulty = DIFFICULTIES[i % DIFFICULTIES.length]
    const style      = pick(STYLES)
    const num        = `${i + 1}/${PER_CATEGORY}`

    process.stdout.write(`     ${num}  [${difficulty}]  generating...`)

    try {
      const lesson = await generate(category, difficulty, style, existingTitles)

      // Stamp and save immediately (so a crash midway doesn't lose progress)
      lesson.id        = uniqueId()
      lesson.createdAt = new Date().toISOString()

      store.lessons.push(lesson)
      saveStore(store)

      existingTitles.push(lesson.title)
      generated++

      process.stdout.write(`\r     ${num}  [${difficulty}]  ✓  "${lesson.title}"\n`)

      // Small delay between calls to stay within rate limits
      if (i < PER_CATEGORY - 1) await new Promise(r => setTimeout(r, 800))

    } catch (err) {
      failed++
      process.stdout.write(`\r     ${num}  [${difficulty}]  ✗  ${err.message}\n`)
    }
  }
}

console.log(`\n✅  Done!`)
console.log(`   Generated : ${generated}`)
console.log(`   Failed    : ${failed}`)
console.log(`   Total in store: ${store.lessons.length}\n`)
