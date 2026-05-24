import { Router } from 'express'
import Anthropic from '@anthropic-ai/sdk'

const router = Router()

let _client = null
const getClient = () => {
  if (!_client) _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  return _client
}

const SYSTEM_PROMPT = `You create sharp, educational multiple-choice quiz questions from lesson content.
Rules:
- The question must test genuine conceptual understanding, not surface-level word recall
- Wrong options must be plausible — they should look credible to someone who skimmed the lesson
- Exactly one correct answer
- Keep every option under 14 words
- Explanation should be 1-2 sentences, illuminating WHY the answer is correct

Respond ONLY with valid JSON — no markdown, no backticks:
{
  "question": "the question text",
  "options": ["option A", "option B", "option C"],
  "correct": 0,
  "explanation": "brief explanation of the correct answer"
}`

router.post('/challenge', async (req, res) => {
  const { title = '', hook = '', script = '', keywords = [], category = '' } = req.body

  const userPrompt = [
    `Category: ${category}`,
    `Title: ${title}`,
    `Hook: ${hook}`,
    `Script: ${script}`,
    keywords.length ? `Key terms: ${keywords.join(', ')}` : '',
  ].filter(Boolean).join('\n')

  try {
    const message = await getClient().messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }],
    })

    const raw  = message.content[0].text.trim()
    const text = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
    const quiz = JSON.parse(text)

    // Validate shape before sending
    if (!quiz.question || !Array.isArray(quiz.options) || quiz.options.length < 2) {
      throw new Error('Malformed quiz response')
    }

    res.json(quiz)
  } catch (err) {
    console.error('Challenge error:', err.message)
    res.status(500).json({ error: 'Challenge generation failed', details: err.message })
  }
})

export default router
