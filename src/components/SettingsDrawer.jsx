import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { importLessons } from '../lib/api'

const TEXT_KEY   = 'tokken_large_text'
const SEEN_KEY   = 'tokken_seen_ids'
const VISIT_KEY  = 'tokken_last_visit'
const STREAK_KEY = 'tokken_streak'
const ACTIVE_KEY = 'tokken_last_active'

function Toggle({ on, onToggle, label, description }) {
  return (
    <button className="settings-row" onClick={onToggle}>
      <div className="settings-row-text">
        <span className="settings-row-label">{label}</span>
        {description && <span className="settings-row-desc">{description}</span>}
      </div>
      <div className={`settings-toggle ${on ? 'on' : ''}`}>
        <div className="settings-thumb" />
      </div>
    </button>
  )
}

function ActionRow({ label, description, actionLabel, danger, onAction }) {
  const [confirming, setConfirming] = useState(false)

  const handleClick = () => {
    if (!confirming) { setConfirming(true); return }
    setConfirming(false)
    onAction()
  }

  return (
    <button className={`settings-row ${danger ? 'danger' : ''}`} onClick={handleClick}>
      <div className="settings-row-text">
        <span className="settings-row-label">{label}</span>
        {description && <span className="settings-row-desc">{description}</span>}
      </div>
      <span className={`settings-action-label ${confirming ? 'confirm' : ''}`}>
        {confirming ? 'Tap again to confirm' : actionLabel}
      </span>
    </button>
  )
}

// ── CSV parser (handles quoted fields, commas inside quotes) ─────────────────
function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/)
  if (lines.length < 2) return []

  const headers = splitCSVRow(lines[0])

  return lines.slice(1)
    .filter(l => l.trim())
    .map(line => {
      const values = splitCSVRow(line)
      const obj = {}
      headers.forEach((h, i) => { obj[h.trim()] = (values[i] || '').trim() })
      return obj
    })
}

function splitCSVRow(row) {
  const cells = []
  let cur = '', inQ = false
  for (let i = 0; i < row.length; i++) {
    const c = row[i]
    if (c === '"') {
      if (inQ && row[i + 1] === '"') { cur += '"'; i++ }
      else inQ = !inQ
    } else if (c === ',' && !inQ) {
      cells.push(cur); cur = ''
    } else {
      cur += c
    }
  }
  cells.push(cur)
  return cells
}

export default function SettingsDrawer({ isOpen, onClose }) {
  const [largeText, setLargeText] = useState(
    () => localStorage.getItem(TEXT_KEY) === '1'
  )
  const [importStatus, setImportStatus] = useState(null) // null | 'loading' | {added,skipped,total} | {error}
  const fileRef = useRef(null)

  // Apply large-text class to html element
  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeText)
    try { localStorage.setItem(TEXT_KEY, largeText ? '1' : '0') } catch {}
  }, [largeText])

  // Restore on mount from storage
  useEffect(() => {
    const stored = localStorage.getItem(TEXT_KEY) === '1'
    document.documentElement.classList.toggle('large-text', stored)
  }, [])

  const resetHistory = () => {
    try {
      localStorage.removeItem(SEEN_KEY)
      localStorage.removeItem(VISIT_KEY)
    } catch {}
    onClose()
    setTimeout(() => window.location.reload(), 300)
  }

  const resetStreak = () => {
    try {
      localStorage.removeItem(STREAK_KEY)
      localStorage.removeItem(ACTIVE_KEY)
    } catch {}
    onClose()
    setTimeout(() => window.location.reload(), 300)
  }

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''           // reset so same file can be re-selected
    setImportStatus('loading')

    try {
      const text = await file.text()
      const rows = parseCSV(text)
      if (rows.length === 0) {
        setImportStatus({ error: 'No rows found. Check the CSV has a header row.' })
        return
      }
      const result = await importLessons(rows)
      setImportStatus(result)
    } catch (err) {
      setImportStatus({ error: err.message })
    }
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
            className="settings-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          >
            <div className="drawer-header">
              <h2 className="drawer-title">Settings</h2>
              <button className="drawer-close" onClick={onClose} aria-label="Close">✕</button>
            </div>

            <div className="settings-body">

              {/* Display */}
              <div className="settings-section">
                <span className="settings-section-label">Display</span>
                <Toggle
                  on={largeText}
                  onToggle={() => setLargeText(v => !v)}
                  label="Large text"
                  description="Bigger font sizes for easier reading"
                />
              </div>

              {/* Progress */}
              <div className="settings-section">
                <span className="settings-section-label">Progress</span>
                <ActionRow
                  label="Reset lesson history"
                  description="You'll see all lessons again as new"
                  actionLabel="Reset"
                  danger
                  onAction={resetHistory}
                />
                <ActionRow
                  label="Reset streak"
                  description="Clears your current streak counter"
                  actionLabel="Reset"
                  danger
                  onAction={resetStreak}
                />
              </div>

              {/* Content */}
              <div className="settings-section">
                <span className="settings-section-label">Content</span>

                {/* Hidden file input */}
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />

                <button
                  className="settings-row"
                  onClick={() => { setImportStatus(null); fileRef.current?.click() }}
                  disabled={importStatus === 'loading'}
                >
                  <div className="settings-row-text">
                    <span className="settings-row-label">Import lessons (CSV)</span>
                    <span className="settings-row-desc">Add your own lessons from a spreadsheet</span>
                  </div>
                  <span className="settings-action-label">
                    {importStatus === 'loading' ? '…' : 'Choose file'}
                  </span>
                </button>

                {/* Status feedback */}
                {importStatus && importStatus !== 'loading' && (
                  <div className={`import-status ${importStatus.error ? 'error' : 'ok'}`}>
                    {importStatus.error
                      ? `⚠ ${importStatus.error}`
                      : `✓ Added ${importStatus.added} lesson${importStatus.added !== 1 ? 's' : ''}${importStatus.skipped ? ` · ${importStatus.skipped} skipped (duplicates)` : ''} · ${importStatus.total} total`
                    }
                  </div>
                )}

                <div className="settings-csv-hint">
                  <p className="settings-row-desc" style={{ padding: '8px 16px' }}>
                    CSV columns: <code>title, hook, script, category, difficulty, background_style, keywords, fun_fact, extended, follow_up_topics, visual_cues</code>
                    <br />Use <code>;</code> to separate multiple values in the last three columns.
                    <br />Category must be one of: Science, History, Math, Tech &amp; AI, Philosophy, Psychology, Economics.
                  </p>
                </div>
              </div>

              {/* About */}
              <div className="settings-section">
                <span className="settings-section-label">About</span>
                <div className="settings-about">
                  <p className="settings-about-name">Lumio ✨</p>
                  <p className="settings-about-sub">
                    Nourish your curiosity.<br />
                    One story at a time.<br />
                    Built with Claude.
                  </p>
                </div>
              </div>

            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
