import { useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'

const ONBOARD_KEY = 'tokken_onboarded'

const HOW_ITEMS = [
  { icon: '🌊', label: 'Swipe to explore' },
  { icon: '🌿', label: 'Go deeper' },
  { icon: '💫', label: 'Test yourself' },
  { icon: '🌱', label: 'Follow your curiosity' },
]

export default function Onboarding({ onDone }) {
  const [step, setStep] = useState(0)

  const advance = () => {
    if (step < 2) {
      setStep(s => s + 1)
    } else {
      try { localStorage.setItem(ONBOARD_KEY, '1') } catch {}
      onDone()
    }
  }

  const steps = [
    // Step 0 — Welcome
    <motion.div
      key="s0"
      className="ob-step"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <motion.div
        className="ob-icon"
        animate={{ scale: [1, 1.12, 1], rotate: [-4, 4, -4, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >✨</motion.div>
      <h1 className="ob-title">Lumio</h1>
      <p className="ob-body">
        Nourish your curiosity.<br />One story at a time.
      </p>
    </motion.div>,

    // Step 1 — How it works
    <motion.div
      key="s1"
      className="ob-step"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <h2 className="ob-title" style={{ fontSize: 'clamp(24px, 6vw, 32px)' }}>
        How it works
      </h2>
      <div className="ob-how-grid">
        {HOW_ITEMS.map(({ icon, label }, i) => (
          <motion.div
            key={label}
            className="ob-how-item"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.08, duration: 0.3 }}
          >
            <span className="ob-how-icon">{icon}</span>
            <span className="ob-how-label">{label}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>,

    // Step 2 — Streak
    <motion.div
      key="s2"
      className="ob-step"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <motion.div
        className="ob-icon"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      >🌸</motion.div>
      <h2 className="ob-title">Grow every day</h2>
      <p className="ob-body">
        A little learning each day adds up<br />
        to something beautiful over time.
      </p>
    </motion.div>,
  ]

  return createPortal(
    <motion.div
      className="ob-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Background glow */}
      <div className="ob-glow" />

      {/* Step content */}
      <div className="ob-content">
        <AnimatePresence mode="wait">
          {steps[step]}
        </AnimatePresence>
      </div>

      {/* Dot progress */}
      <div className="ob-dots">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className={`ob-dot ${i === step ? 'active' : ''}`}
            onClick={() => i < step && setStep(i)}
          />
        ))}
      </div>

      {/* CTA */}
      <motion.button
        className="ob-cta"
        onClick={advance}
        whileTap={{ scale: 0.95 }}
      >
        {step === 0 ? 'Begin' : step === 1 ? 'Continue' : "Let's bloom ✨"}
      </motion.button>

      {/* Skip */}
      {step < 2 && (
        <button className="ob-skip" onClick={advance}>
          Skip
        </button>
      )}
    </motion.div>,
    document.body
  )
}
