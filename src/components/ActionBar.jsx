import { useState } from 'react'
import { generateChallenge } from '../lib/api'
import { requestApproval } from '../lib/apiGate'

// ── localStorage helpers ──────────────────────────────────────────────────────
const LIKES_KEY = 'tokken_likes'
const SAVES_KEY = 'tokken_saves'

function loadLikes() {
  try { return new Set(JSON.parse(localStorage.getItem(LIKES_KEY) || '[]')) }
  catch { return new Set() }
}
function persistLikes(likes) {
  try { localStorage.setItem(LIKES_KEY, JSON.stringify([...likes])) } catch {}
}
function loadSaves() {
  try { return JSON.parse(localStorage.getItem(SAVES_KEY) || '[]') }
  catch { return [] }
}
function persistSaves(saves) {
  try { localStorage.setItem(SAVES_KEY, JSON.stringify(saves)) } catch {}
}

// ── Heart burst particles ─────────────────────────────────────────────────────
function HeartBurst() {
  return (
    <div className="heart-burst" aria-hidden="true">
      <span className="heart-particle hp0">❤️</span>
      <span className="heart-particle hp1">❤️</span>
      <span className="heart-particle hp2">❤️</span>
      <span className="heart-particle hp3">❤️</span>
      <span className="heart-particle hp4">❤️</span>
    </div>
  )
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function ActionBar({ lesson, streak = 0, onGoDeeper, onChallenge, onSpeedRead }) {
  const [liked,       setLiked]       = useState(() => loadLikes().has(lesson.id))
  const [saved,       setSaved]       = useState(() => loadSaves().some(l => l.id === lesson.id))
  const [burst,       setBurst]       = useState(false)
  const [copied,      setCopied]      = useState(false)
  const [challenging, setChallenging] = useState(false)
  const [likeCount]   = useState(() => Math.floor(Math.random() * 800) + 200)

  const handleLike = () => {
    const likes = loadLikes()
    if (liked) {
      likes.delete(lesson.id)
    } else {
      likes.add(lesson.id)
      setBurst(true)
      setTimeout(() => setBurst(false), 800)
    }
    setLiked(prev => !prev)
    persistLikes(likes)
  }

  const handleSave = () => {
    const saves = loadSaves()
    if (saved) {
      persistSaves(saves.filter(l => l.id !== lesson.id))
    } else {
      persistSaves([...saves, lesson])
    }
    setSaved(prev => !prev)
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(`${lesson.hook}\n\n${lesson.script}`)
    } catch {}
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleChallenge = async () => {
    if (challenging) return
    // ── API gate ──────────────────────────────────────────────────────────────
    const ok = await requestApproval()
    if (!ok) return
    // ─────────────────────────────────────────────────────────────────────────
    setChallenging(true)
    try {
      const quiz = await generateChallenge(lesson)
      onChallenge(quiz)
    } catch {
      // silently fail — button resets
    } finally {
      setChallenging(false)
    }
  }

  return (
    <div className="action-bar">

      {/* Streak — shown above heart when > 0 */}
      {streak > 0 && (
        <div className="action-streak" title={`${streak}-day streak`}>
          <span className="action-streak-fire">🔥</span>
          <span className="action-streak-count">{streak}</span>
        </div>
      )}

      {/* Like */}
      <button
        className={`action-btn ${liked ? 'liked' : ''}`}
        onClick={handleLike}
        aria-label={liked ? 'Unlike' : 'Like'}
      >
        {burst && <HeartBurst />}
        <span className="action-icon">{liked ? '❤️' : '🤍'}</span>
        <span className="action-count">{liked ? likeCount + 1 : likeCount}</span>
      </button>

      {/* Save */}
      <button
        className={`action-btn ${saved ? 'saved' : ''}`}
        onClick={handleSave}
        aria-label={saved ? 'Unsave' : 'Save'}
      >
        <span className="action-icon">{saved ? '⭐' : '☆'}</span>
      </button>

      {/* Share */}
      <button className="action-btn" onClick={handleShare} aria-label="Share">
        <span className="action-icon">🔗</span>
        {copied && <span className="copied-toast">Copied!</span>}
      </button>

      {/* Go Deeper */}
      <button className="action-btn" onClick={onGoDeeper} aria-label="Go deeper">
        <span className="action-icon">🌿</span>
      </button>

      {/* Challenge — gated */}
      <button
        className={`action-btn ${challenging ? 'challenging' : ''}`}
        onClick={handleChallenge}
        aria-label="Test yourself"
        disabled={challenging}
      >
        <span className="action-icon">{challenging ? '⏳' : '💫'}</span>
      </button>

      {/* Speed Read */}
      <button className="action-btn" onClick={onSpeedRead} aria-label="Speed read">
        <span className="action-icon">🌙</span>
      </button>

    </div>
  )
}
