import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CATEGORY_COLORS } from '../lib/constants'

const SAVES_KEY = 'tokken_saves'

function loadSaves() {
  try { return JSON.parse(localStorage.getItem(SAVES_KEY) || '[]') }
  catch { return [] }
}

export default function SavedDrawer({ isOpen, onClose }) {
  const [saves, setSaves] = useState([])

  useEffect(() => {
    if (isOpen) setSaves(loadSaves())
  }, [isOpen])

  const handleRemove = (id) => {
    const updated = saves.filter(l => l.id !== id)
    setSaves(updated)
    try { localStorage.setItem(SAVES_KEY, JSON.stringify(updated)) } catch {}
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
            onClick={onClose}
          />
          <motion.div
            className="saved-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          >
            <div className="drawer-header">
              <h2 className="drawer-title">
                Saved
                <span className="drawer-count">{saves.length}</span>
              </h2>
              <button className="drawer-close" onClick={onClose} aria-label="Close">✕</button>
            </div>

            {saves.length === 0 ? (
              <div className="drawer-empty">
                <span className="drawer-empty-icon">🏷️</span>
                <p>No saved lessons yet.</p>
                <p className="drawer-empty-sub">Tap 🏷️ on any card to save it here.</p>
              </div>
            ) : (
              <div className="drawer-grid">
                {saves.map(lesson => {
                  const color = CATEGORY_COLORS[lesson.category] || '#00E5A0'
                  return (
                    <div key={lesson.id} className="saved-tile" style={{ '--accent': color }}>
                      <div className="saved-tile-accent" />
                      <span className="saved-tile-cat">{lesson.category}</span>
                      <p className="saved-tile-hook">{lesson.hook}</p>
                      <button
                        className="saved-tile-remove"
                        onClick={() => handleRemove(lesson.id)}
                        aria-label="Remove saved lesson"
                      >✕</button>
                    </div>
                  )
                })}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
