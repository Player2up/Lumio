import { useRef, useState, useEffect } from 'react'
import { motion, useInView } from 'framer-motion'
import CardOverlay from './CardOverlay'
import ActionBar from './ActionBar'
import ProgressRing from './ProgressRing'
import GoDeeper from './GoDeeper'
import ChallengeModal from './ChallengeModal'
import SpeedReader from './SpeedReader'
import { CATEGORY_COLORS, BG_CLASS } from '../lib/constants'

export default function LessonCard({ lesson, index, onRabbitHole, streak = 0 }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { amount: 0.6 })

  const [goDeeperOpen,  setGoDeeperOpen]  = useState(false)
  const [challengeQuiz, setChallengeQuiz] = useState(null)
  const [speedReading,  setSpeedReading]  = useState(false)
  const [photoSrc,      setPhotoSrc]      = useState(null)

  const accentColor = CATEGORY_COLORS[lesson.category] || '#00E5A0'
  const bgClass     = BG_CLASS[lesson.background_style] || 'bg-molecular'

  // Fetch a relevant thumbnail from Wikipedia (CORS-open, no API key needed)
  useEffect(() => {
    // Try first keyword, fall back to second, then category
    const candidates = [
      ...(lesson.keywords || []).slice(0, 2),
      lesson.category,
    ].filter(Boolean)

    let cancelled = false
    const controllers = []

    async function tryNext(index) {
      if (index >= candidates.length || cancelled) return
      const ctrl = new AbortController()
      controllers.push(ctrl)
      try {
        const res = await fetch(
          `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(candidates[index])}`,
          { signal: ctrl.signal }
        )
        if (!res.ok) throw new Error('no page')
        const data = await res.json()
        if (data?.thumbnail?.source && !cancelled) {
          setPhotoSrc(data.thumbnail.source)
        } else {
          tryNext(index + 1)
        }
      } catch {
        tryNext(index + 1)
      }
    }

    tryNext(0)
    return () => { cancelled = true; controllers.forEach(c => c.abort()) }
  }, [lesson.id]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <motion.div
      ref={ref}
      className="lesson-card"
      style={{ '--accent': accentColor }}
      initial={{ opacity: 0.5, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0.5, y: 20 }}
      transition={{ type: 'spring', stiffness: 180, damping: 22 }}
    >
      <div className="accent-line" />

      <div className="lesson-meta">
        <span>{lesson.category}</span>
        <span>#{String(index + 1).padStart(2, '0')}</span>
      </div>

      <ProgressRing isInView={isInView} accentColor={accentColor} />

      <div className={bgClass} aria-hidden="true" />

      {photoSrc && (
        <img
          className="card-photo"
          src={photoSrc}
          alt=""
          aria-hidden="true"
          onError={() => setPhotoSrc(null)}
        />
      )}

      <div className="grain-overlay" aria-hidden="true" />

      <CardOverlay lesson={lesson} isInView={isInView} accentColor={accentColor} />

      <ActionBar
        lesson={lesson}
        streak={streak}
        onGoDeeper={() => setGoDeeperOpen(true)}
        onChallenge={(quiz) => setChallengeQuiz(quiz)}
        onSpeedRead={() => setSpeedReading(true)}
      />

      <GoDeeper
        lesson={lesson}
        isOpen={goDeeperOpen}
        onClose={() => setGoDeeperOpen(false)}
        accentColor={accentColor}
        onRabbitHole={(topic) => {
          setGoDeeperOpen(false)
          onRabbitHole?.(topic)
        }}
      />

      <ChallengeModal
        quiz={challengeQuiz}
        isOpen={!!challengeQuiz}
        onClose={() => setChallengeQuiz(null)}
        accentColor={accentColor}
      />

      <SpeedReader
        lesson={lesson}
        isOpen={speedReading}
        onClose={() => setSpeedReading(false)}
      />
    </motion.div>
  )
}
