import { Router } from 'express'
import Anthropic from '@anthropic-ai/sdk'

const router = Router()

// Client created lazily so dotenv has time to load before first use
let _client = null
const getClient = () => {
  if (!_client) _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  return _client
}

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

const CATEGORIES = ['Science', 'History', 'Math', 'Tech & AI', 'Philosophy', 'Psychology', 'Economics']

router.post('/generate', async (req, res) => {
  const {
    topic,
    category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)],
    difficulty = 'intermediate',
    style = 'curious narrator',
    excludeTopics = [],
  } = req.body

  const userPrompt = [
    topic ? `Topic: ${topic}` : 'Pick a genuinely fascinating topic — something most people have never heard of.',
    `Category: ${category}`,
    `Difficulty: ${difficulty}`,
    `Style: ${style}`,
    excludeTopics.length ? `Do not cover these topics: ${excludeTopics.join(', ')}` : '',
  ].filter(Boolean).join('\n')

  try {
    const message = await getClient().messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }],
    })

    const raw = message.content[0].text.trim()
    // Strip markdown code fences if the model wraps output despite instructions
    const text = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
    const lesson = JSON.parse(text)
    lesson.id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

    res.json(lesson)
  } catch (err) {
    console.error('Generation error:', err.message)
    res.status(500).json({ error: 'Generation failed', details: err.message })
  }
})

export default router
