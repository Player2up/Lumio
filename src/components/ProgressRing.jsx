import { useEffect, useRef, useState } from 'react'

const DURATION = 30          // seconds per card
const R        = 18
const CIRC     = 2 * Math.PI * R  // ≈ 113.1

export default function ProgressRing({ isInView, accentColor }) {
  const [progress, setProgress] = useState(0)
  const intervalRef = useRef(null)
  const startRef    = useRef(null)

  useEffect(() => {
    if (isInView) {
      // Resume from wherever we were (accounts for partial views)
      startRef.current = Date.now() - progress * DURATION * 1000

      intervalRef.current = setInterval(() => {
        const elapsed = (Date.now() - startRef.current) / 1000
        const p = Math.min(elapsed / DURATION, 1)
        setProgress(p)
        if (p >= 1) clearInterval(intervalRef.current)
      }, 80)
    } else {
      clearInterval(intervalRef.current)
      setProgress(0)   // reset when card scrolls out of view
    }

    return () => clearInterval(intervalRef.current)
  }, [isInView]) // eslint-disable-line react-hooks/exhaustive-deps

  const offset = CIRC * (1 - progress)

  return (
    <div className="progress-ring" aria-hidden="true">
      <svg width="44" height="44" viewBox="0 0 44 44">
        {/* Track */}
        <circle
          cx="22" cy="22" r={R}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="2.5"
        />
        {/* Fill */}
        <circle
          cx="22" cy="22" r={R}
          fill="none"
          stroke={accentColor}
          strokeWidth="2.5"
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 22 22)"
          style={{ transition: 'stroke-dashoffset 0.08s linear' }}
        />
      </svg>
    </div>
  )
}
