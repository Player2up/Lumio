import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CATEGORY_COLORS } from '../lib/constants'

const CAT_VIEWS_KEY = 'tokken_category_views'
const SEEN_KEY      = 'tokken_seen_ids'
const SAVES_KEY     = 'tokken_saves'
const STREAK_KEY    = 'tokken_streak'

function loadStats() {
  const catViews  = (() => { try { return JSON.parse(localStorage.getItem(CAT_VIEWS_KEY) || '{}') } catch { return {} } })()
  const seenIds   = (() => { try { return JSON.parse(localStorage.getItem(SEEN_KEY)      || '[]') } catch { return [] } })()
  const saves     = (() => { try { return JSON.parse(localStorage.getItem(SAVES_KEY)     || '[]') } catch { return [] } })()
  const streak    = parseInt(localStorage.getItem(STREAK_KEY) || '0', 10)
  return { catViews, totalSeen: seenIds.length, totalSaved: saves.length, streak }
}

const CATEGORIES = ['Science', 'History', 'Math', 'Tech & AI', 'Philosophy', 'Psychology', 'Economics']

export default function KnowledgeGraph({ isOpen, onClose }) {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    if (isOpen) setStats(loadStats())
  }, [isOpen])

  const maxViews = stats ? Math.max(1, ...CATEGORIES.map(c => stats.catViews[c] || 0)) : 1

  return (
    <AnimatePresence>
      {isOpen && stats && (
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
            className="kg-panel"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
          >
            <div className="sheet-handle" />

            <div className="kg-header">
              <h2 className="kg-title">Learning Map</h2>
              <button className="drawer-close" onClick={onClose} aria-label="Close">✕</button>
            </div>

            {/* Top stats row */}
            <div className="kg-stats-row">
              <div className="kg-stat">
                <span className="kg-stat-num">{stats.totalSeen}</span>
                <span className="kg-stat-label">Explored</span>
              </div>
              <div className="kg-stat">
                <span className="kg-stat-num">{stats.totalSaved}</span>
                <span className="kg-stat-label">Saved</span>
              </div>
              <div className="kg-stat">
                <span className="kg-stat-num">🔥{stats.streak}</span>
                <span className="kg-stat-label">Streak</span>
              </div>
            </div>

            {/* Category bubbles */}
            <div className="kg-body">
              <p className="kg-section-label">Topics explored</p>
              <div className="kg-bubbles">
                {CATEGORIES.map((cat, i) => {
                  const views  = stats.catViews[cat] || 0
                  const ratio  = views / maxViews
                  const size   = 52 + Math.round(ratio * 52)  // 52–104 px
                  const color  = CATEGORY_COLORS[cat] || '#00E5A0'
                  return (
                    <motion.div
                      key={cat}
                      className="kg-bubble"
                      style={{
                        width:  size,
                        height: size,
                        background: views > 0
                          ? `radial-gradient(circle at 35% 35%, ${color}33, ${color}11)`
                          : 'rgba(255,255,255,0.04)',
                        border: `1.5px solid ${views > 0 ? color + '55' : 'rgba(255,255,255,0.08)'}`,
                        boxShadow: views > 0 ? `0 0 ${16 + ratio*20}px ${color}22` : 'none',
                      }}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: i * 0.06, type: 'spring', stiffness: 220, damping: 18 }}
                    >
                      <span className="kg-bubble-count" style={{ color: views > 0 ? color : 'rgba(255,255,255,0.2)' }}>
                        {views}
                      </span>
                      <span className="kg-bubble-name">{cat}</span>
                    </motion.div>
                  )
                })}
              </div>

              {/* Category breakdown bars */}
              <p className="kg-section-label" style={{ marginTop: 24 }}>Breakdown</p>
              <div className="kg-bars">
                {CATEGORIES.filter(c => (stats.catViews[c] || 0) > 0)
                  .sort((a, b) => (stats.catViews[b] || 0) - (stats.catViews[a] || 0))
                  .map(cat => {
                    const views = stats.catViews[cat] || 0
                    const ratio = views / maxViews
                    const color = CATEGORY_COLORS[cat] || '#00E5A0'
                    return (
                      <div key={cat} className="kg-bar-row">
                        <span className="kg-bar-label">{cat}</span>
                        <div className="kg-bar-track">
                          <motion.div
                            className="kg-bar-fill"
                            style={{ background: color }}
                            initial={{ width: 0 }}
                            animate={{ width: `${ratio * 100}%` }}
                            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
                          />
                        </div>
                        <span className="kg-bar-count" style={{ color }}>{views}</span>
                      </div>
                    )
                  })}
                {CATEGORIES.every(c => !stats.catViews[c]) && (
                  <p className="kg-empty">Start exploring — your learning map will fill in here.</p>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
