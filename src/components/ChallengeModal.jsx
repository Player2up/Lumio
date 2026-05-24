import { useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'

export default function ChallengeModal({ quiz, isOpen, onClose, accentColor }) {
  const [selected,  setSelected]  = useState(null)
  const [revealed,  setRevealed]  = useState(false)

  if (!quiz) return null

  const handleSelect = (i) => {
    if (revealed) return
    setSelected(i)
    setRevealed(true)
  }

  const handleClose = () => {
    setSelected(null)
    setRevealed(false)
    onClose()
  }

  const isCorrect = selected === quiz.correct

  const optionClass = (i) => {
    if (!revealed) return 'challenge-option'
    if (i === quiz.correct) return 'challenge-option correct'
    if (i === selected && !isCorrect) return 'challenge-option wrong'
    return 'challenge-option dim'
  }

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={revealed ? handleClose : undefined}
          />
          <motion.div
            className="challenge-modal"
            style={{ '--accent': accentColor }}
            initial={{ opacity: 0, scale: 0.9, x: '-50%', y: 'calc(-50% + 30px)' }}
            animate={{ opacity: 1, scale: 1,   x: '-50%', y: '-50%' }}
            exit={{ opacity: 0, scale: 0.9,    x: '-50%', y: 'calc(-50% + 30px)' }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
          >
            {/* Header */}
            <div className="challenge-header">
              <span className="challenge-label" style={{ color: accentColor }}>🎯 Quick Challenge</span>
              <button className="drawer-close" onClick={handleClose} aria-label="Close">✕</button>
            </div>

            {/* Question */}
            <p className="challenge-question">{quiz.question}</p>

            {/* Options */}
            <div className="challenge-options">
              {quiz.options.map((opt, i) => (
                <motion.button
                  key={i}
                  className={optionClass(i)}
                  onClick={() => handleSelect(i)}
                  whileTap={!revealed ? { scale: 0.97 } : {}}
                >
                  <span className="challenge-letter">
                    {['A', 'B', 'C', 'D'][i]}
                  </span>
                  <span className="challenge-opt-text">{opt}</span>
                  {revealed && i === quiz.correct && (
                    <span className="challenge-tick">✓</span>
                  )}
                  {revealed && i === selected && !isCorrect && i !== quiz.correct && (
                    <span className="challenge-cross">✗</span>
                  )}
                </motion.button>
              ))}
            </div>

            {/* Result + explanation */}
            <AnimatePresence>
              {revealed && (
                <motion.div
                  className={`challenge-result ${isCorrect ? 'correct' : 'wrong'}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="challenge-result-headline">
                    {isCorrect ? '🎉 Correct!' : '💭 Not quite'}
                  </p>
                  <p className="challenge-explanation">{quiz.explanation}</p>
                  <button
                    className="challenge-done-btn"
                    style={{ background: accentColor }}
                    onClick={handleClose}
                  >Done</button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  )
}
