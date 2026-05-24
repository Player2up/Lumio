import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { generateLesson } from '../lib/api'
import { requestApproval } from '../lib/apiGate'
import { CATEGORY_COLORS } from '../lib/constants'

const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced']
const CATEGORIES   = ['Science', 'History', 'Math', 'Tech & AI', 'Philosophy', 'Psychology', 'Economics']

const SURPRISE_TOPICS = [
  'Why do we dream?',
  'The mathematics of music',
  'How trees secretly communicate',
  'The way light bends through water',
  "Why cats purr when they're stressed",
  'The hidden geometry of honeycombs',
  'How memories are stored while we sleep',
  'The philosophy of being present',
  'Why kindness is contagious',
  'The science of awe and wonder',
  'How ancient peoples mapped the stars',
  'Why the ocean glows blue at night',
]

export default function GeneratorPanel({ isOpen, onClose, onAddLesson, initialTopic = '' }) {
  const [topic,      setTopic]      = useState(initialTopic)
  const [category,   setCategory]   = useState('Science')
  const [difficulty, setDifficulty] = useState('Intermediate')
  const [generating, setGenerating] = useState(false)
  const [preview,    setPreview]    = useState(null)
  const [error,      setError]      = useState(null)

  const accentColor = CATEGORY_COLORS[category] || '#00E5A0'

  // When opened via Rabbit Hole, pre-fill topic and prompt to generate
  // (user still has to tap Generate — no auto-call to avoid silent API charges)
  useEffect(() => {
    if (isOpen && initialTopic) {
      setTopic(initialTopic)
      setPreview(null)
      setError(null)
    }
  }, [isOpen, initialTopic])

  const handleSurprise = () => {
    setTopic(SURPRISE_TOPICS[Math.floor(Math.random() * SURPRISE_TOPICS.length)])
    setPreview(null)
  }

  const handleGenerate = async (overrideTopic) => {
    // ── API gate ──────────────────────────────────────────────────────────────
    const ok = await requestApproval()
    if (!ok) return
    // ─────────────────────────────────────────────────────────────────────────
    setGenerating(true)
    setError(null)
    setPreview(null)
    const topicToUse = (overrideTopic ?? topic).trim() || category
    try {
      const lesson = await generateLesson({ topic: topicToUse, category, difficulty })
      setPreview(lesson)
    } catch {
      setError('Generation failed — check your connection and try again.')
    } finally {
      setGenerating(false)
    }
  }

  const handleAdd = () => {
    if (!preview) return
    onAddLesson(preview)
    setPreview(null)
    setTopic('')
    onClose()
  }

  const handleClose = () => {
    setPreview(null)
    setError(null)
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
          />
          <motion.div
            className="generator-panel"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 290, damping: 30 }}
          >
            <div className="sheet-handle" />

            <div className="gen-header">
              <h2 className="gen-title">
                {initialTopic ? '🌊 Deep Dive' : '✨ Create a Story'}
              </h2>
              <button className="drawer-close" onClick={handleClose} aria-label="Close">✕</button>
            </div>

            {/* Topic */}
            <div className="gen-field">
              <label className="gen-label">Topic (optional)</label>
              <div className="gen-input-row">
                <input
                  className="gen-input"
                  placeholder="e.g. Why stars twinkle…"
                  value={topic}
                  onChange={e => { setTopic(e.target.value); setPreview(null) }}
                  onKeyDown={e => e.key === 'Enter' && !generating && handleGenerate()}
                />
                <button className="gen-surprise" onClick={handleSurprise} title="Surprise me!">🎲</button>
              </div>
            </div>

            {/* Category */}
            <div className="gen-field">
              <label className="gen-label">Category</label>
              <div className="gen-chips">
                {CATEGORIES.map(c => (
                  <button
                    key={c}
                    className={`gen-chip ${category === c ? 'active' : ''}`}
                    style={{ '--chip-color': CATEGORY_COLORS[c] }}
                    onClick={() => { setCategory(c); setPreview(null) }}
                  >{c}</button>
                ))}
              </div>
            </div>

            {/* Difficulty */}
            <div className="gen-field">
              <label className="gen-label">Difficulty</label>
              <div className="gen-chips">
                {DIFFICULTIES.map(d => (
                  <button
                    key={d}
                    className={`gen-chip ${difficulty === d ? 'active' : ''}`}
                    style={{ '--chip-color': accentColor }}
                    onClick={() => setDifficulty(d)}
                  >{d}</button>
                ))}
              </div>
            </div>

            {/* Generate button */}
            <button
              className="gen-btn"
              style={{ '--accent': accentColor }}
              onClick={() => handleGenerate()}
              disabled={generating}
            >
              {generating ? <span className="gen-spinner" /> : '✨ Generate'}
            </button>

            {error && <p className="gen-error">{error}</p>}

            {/* Preview */}
            {preview && (
              <motion.div
                className="gen-preview"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="gen-preview-inner" style={{ '--accent': accentColor }}>
                  <div className="gen-preview-accent" />
                  <span className="gen-preview-cat">{preview.category}</span>
                  <p className="gen-preview-hook">{preview.hook}</p>
                  <p className="gen-preview-script">
                    {preview.script?.slice(0, 130)}…
                  </p>
                </div>
                <button
                  className="gen-add-btn"
                  style={{ background: accentColor }}
                  onClick={handleAdd}
                >
                  + Add to Feed
                </button>
              </motion.div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
