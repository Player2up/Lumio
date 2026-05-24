import { useState, useEffect, useRef } from 'react'
import Feed from './components/Feed'
import TopicFilter from './components/TopicFilter'
import SavedDrawer from './components/SavedDrawer'
import GeneratorPanel from './components/GeneratorPanel'
import SettingsDrawer from './components/SettingsDrawer'
import Onboarding from './components/Onboarding'
import KnowledgeGraph from './components/KnowledgeGraph'
import ApiGateModal from './components/ApiGateModal'
import { useStreak } from './hooks/useStreak'

const ONBOARD_KEY = 'tokken_onboarded'

export default function App() {
  const streak = useStreak()

  const [filterCategory,  setFilterCategory]  = useState(null)
  const [savedOpen,       setSavedOpen]        = useState(false)
  const [generatorOpen,   setGeneratorOpen]    = useState(false)
  const [settingsOpen,    setSettingsOpen]      = useState(false)
  const [graphOpen,       setGraphOpen]         = useState(false)
  const [fabOpen,         setFabOpen]           = useState(false)
  const fabRef = useRef(null)
  const [rabbitHoleTopic, setRabbitHoleTopic]  = useState('')
  const [bonusLessons,    setBonusLessons]     = useState([])
  const [showOnboarding,  setShowOnboarding]   = useState(
    () => !localStorage.getItem(ONBOARD_KEY)
  )

  // ── Close FAB when clicking outside ──────────────────────────────────────
  useEffect(() => {
    if (!fabOpen) return
    const close = (e) => { if (fabRef.current && !fabRef.current.contains(e.target)) setFabOpen(false) }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [fabOpen])

  // ── Keyboard navigation (desktop) ─────────────────────────────────────────
  useEffect(() => {
    const handleKey = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return
      const feed = document.querySelector('.feed-container')
      if (!feed) return
      if (e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault()
        feed.scrollBy({ top: window.innerHeight, behavior: 'smooth' })
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        feed.scrollBy({ top: -window.innerHeight, behavior: 'smooth' })
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  const handleAddLesson = (lesson) => {
    setBonusLessons(prev => [lesson, ...prev])
  }

  const handleRabbitHole = (topic) => {
    setRabbitHoleTopic(topic)
    setGeneratorOpen(true)
  }

  const handleGeneratorClose = () => {
    setRabbitHoleTopic('')
    setGeneratorOpen(false)
  }

  return (
    <>
      {/* API gate modal — must render early so gate module can register it */}
      <ApiGateModal />

      {showOnboarding && (
        <Onboarding onDone={() => setShowOnboarding(false)} />
      )}

      <TopicFilter activeCategory={filterCategory} onSelect={setFilterCategory} />

      <Feed
        filterCategory={filterCategory}
        bonusLessons={bonusLessons}
        onRabbitHole={handleRabbitHole}
        onOpenGenerator={() => setGeneratorOpen(true)}
        streak={streak}
      />

      {/* Collapsible FAB */}
      <div className={`fab-container${fabOpen ? ' fab-open' : ''}`} ref={fabRef}>
        <div className="fab-items">
          <button className="fab-item" onClick={() => { setSavedOpen(true);    setFabOpen(false) }} aria-label="Saved">
            <span className="fab-icon">🌟</span><span className="fab-label">Saved</span>
          </button>
          <button className="fab-item" onClick={() => { setGeneratorOpen(true); setFabOpen(false) }} aria-label="Generate">
            <span className="fab-icon">🌱</span><span className="fab-label">Generate</span>
          </button>
          <button className="fab-item" onClick={() => { setGraphOpen(true);    setFabOpen(false) }} aria-label="Learning map">
            <span className="fab-icon">🗺️</span><span className="fab-label">Learning map</span>
          </button>
          <button className="fab-item" onClick={() => { setSettingsOpen(true); setFabOpen(false) }} aria-label="Settings">
            <span className="fab-icon">✦</span><span className="fab-label">Settings</span>
          </button>
        </div>
        <button
          className="fab-trigger"
          onClick={() => setFabOpen(o => !o)}
          aria-label={fabOpen ? 'Close menu' : 'Open menu'}
        >
          <span className="fab-trigger-icon">{fabOpen ? '✕' : '☰'}</span>
        </button>
      </div>

      <SavedDrawer    isOpen={savedOpen}    onClose={() => setSavedOpen(false)} />
      <SettingsDrawer isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <KnowledgeGraph isOpen={graphOpen}    onClose={() => setGraphOpen(false)} />

      <GeneratorPanel
        isOpen={generatorOpen}
        onClose={handleGeneratorClose}
        onAddLesson={handleAddLesson}
        initialTopic={rabbitHoleTopic}
      />
    </>
  )
}
