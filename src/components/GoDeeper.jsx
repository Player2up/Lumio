import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'

export default function GoDeeper({ lesson, isOpen, onClose, accentColor, onRabbitHole }) {
  if (!lesson) return null

  // Portal into document.body so fixed positioning escapes the
  // motion.div ancestor (which sets transform, creating a new containing block)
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
            onClick={onClose}
          />
          <motion.div
            className="go-deeper-sheet"
            style={{ '--accent': accentColor }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            drag="y"
            dragConstraints={{ top: 0 }}
            dragElastic={{ top: 0, bottom: 0.25 }}
            onDragEnd={(_, { offset }) => { if (offset.y > 90) onClose() }}
          >
            <div className="sheet-handle" />

            <div className="sheet-header">
              <span className="sheet-badge" style={{ background: accentColor }}>
                Go Deeper
              </span>
              <h2 className="sheet-title">{lesson.title}</h2>
            </div>

            <div className="sheet-body">
              {lesson.fun_fact && (
                <div className="deeper-fact">
                  <span className="deeper-label">💡 Fun Fact</span>
                  <p>{lesson.fun_fact}</p>
                </div>
              )}

              {lesson.extended && (
                <div className="deeper-section">
                  <span className="deeper-label">📖 Deep Dive</span>
                  <p>{lesson.extended}</p>
                </div>
              )}

              {lesson.follow_up_topics?.length > 0 && (
                <div className="deeper-section">
                  <span className="deeper-label">
                    🐇 Rabbit Hole — tap to generate
                  </span>
                  <div className="follow-up-chips">
                    {lesson.follow_up_topics.map(topic => (
                      <button
                        key={topic}
                        className="follow-chip"
                        onClick={() => onRabbitHole?.(topic)}
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  )
}
