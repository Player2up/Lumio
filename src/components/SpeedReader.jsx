import { useState, useEffect, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'

const WPM_OPTIONS = [150, 250, 350, 500]

export default function SpeedReader({ lesson, isOpen, onClose }) {
  const words    = lesson?.script?.split(/\s+/).filter(Boolean) ?? []
  const total    = words.length

  const [index,   setIndex]   = useState(0)
  const [playing, setPlaying] = useState(false)
  const [wpm,     setWpm]     = useState(250)

  const intervalRef = useRef(null)
  const indexRef    = useRef(0)
  indexRef.current  = index

  const stop = useCallback(() => {
    clearInterval(intervalRef.current)
    setPlaying(false)
  }, [])

  const start = useCallback(() => {
    clearInterval(intervalRef.current)
    const ms = Math.round(60_000 / wpm)
    intervalRef.current = setInterval(() => {
      setIndex(prev => {
        if (prev >= total - 1) {
          clearInterval(intervalRef.current)
          setPlaying(false)
          return prev
        }
        return prev + 1
      })
    }, ms)
    setPlaying(true)
  }, [wpm, total])

  // Restart interval when WPM changes while playing
  useEffect(() => {
    if (playing) start()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wpm])

  // Reset on open
  useEffect(() => {
    if (isOpen) {
      setIndex(0)
      setPlaying(false)
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [isOpen])

  const handleClose = () => {
    stop()
    setIndex(0)
    onClose()
  }

  const progress = total > 1 ? index / (total - 1) : 0

  const prevWord = index > 0 ? words[index - 1] : ''
  const currWord = words[index] ?? ''
  const nextWord = index < total - 1 ? words[index + 1] : ''

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="sr-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* Word display */}
          <div className="sr-stage">
            <span className="sr-word sr-prev">{prevWord}</span>
            <AnimatePresence mode="popLayout">
              <motion.span
                key={index}
                className="sr-word sr-curr"
                initial={{ opacity: 0, y: 16, scale: 0.88 }}
                animate={{ opacity: 1, y: 0,  scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.88 }}
                transition={{ duration: 0.12 }}
              >
                {currWord}
              </motion.span>
            </AnimatePresence>
            <span className="sr-word sr-next">{nextWord}</span>
          </div>

          {/* Progress bar */}
          <div className="sr-progress-track">
            <div className="sr-progress-fill" style={{ width: `${progress * 100}%` }} />
          </div>

          <div className="sr-meta">
            <span>{index + 1} / {total} words</span>
            <span>{wpm} WPM</span>
          </div>

          {/* Controls */}
          <div className="sr-controls">
            {/* WPM selector */}
            <div className="sr-wpm-row">
              {WPM_OPTIONS.map(w => (
                <button
                  key={w}
                  className={`sr-wpm-btn ${wpm === w ? 'active' : ''}`}
                  onClick={() => setWpm(w)}
                >{w}</button>
              ))}
            </div>

            <div className="sr-btn-row">
              <button
                className="sr-btn sr-restart"
                onClick={() => { stop(); setIndex(0) }}
                aria-label="Restart"
              >↩</button>

              <button
                className="sr-btn sr-play"
                onClick={playing ? stop : start}
                aria-label={playing ? 'Pause' : 'Play'}
              >
                {playing ? '⏸' : '▶'}
              </button>

              <button
                className="sr-btn sr-close"
                onClick={handleClose}
                aria-label="Close speed reader"
              >✕</button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
