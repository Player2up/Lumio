import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { registerGate, markApproved } from '../lib/apiGate'

export default function ApiGateModal() {
  const [visible,  setVisible]  = useState(false)
  const [resolver, setResolver] = useState(null)

  useEffect(() => {
    // Hand the gate module a function that opens this modal
    registerGate((resolve) => {
      setResolver(() => resolve)
      setVisible(true)
    })
  }, [])

  const handleApprove = () => {
    markApproved()
    setVisible(false)
    resolver?.(true)
    setResolver(null)
  }

  const handleDeny = () => {
    setVisible(false)
    resolver?.(false)
    setResolver(null)
  }

  return createPortal(
    <AnimatePresence>
      {visible && (
        <>
          <motion.div
            className="api-gate-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          />
          <motion.div
            className="api-gate-modal"
            initial={{ opacity: 0, scale: 0.88, x: '-50%', y: 'calc(-50% + 30px)' }}
            animate={{ opacity: 1, scale: 1,    x: '-50%', y: '-50%' }}
            exit={{ opacity: 0, scale: 0.88,    x: '-50%', y: 'calc(-50% + 30px)' }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          >
            <div className="api-gate-warning-bar">⚠ API CALL</div>

            <div className="api-gate-body">
              <p className="api-gate-text">
                This action sends a request to the <strong>Anthropic API</strong> and
                uses your API credits.
              </p>
              <p className="api-gate-text">
                Approving once unlocks all AI features for this session — no
                further prompts until you refresh.
              </p>
              <div className="api-gate-cost">
                Estimated cost per call: <strong>~$0.01 – $0.05</strong>
              </div>
            </div>

            <div className="api-gate-actions">
              <button className="api-gate-deny" onClick={handleDeny}>
                Cancel
              </button>
              <button className="api-gate-approve" onClick={handleApprove}>
                Allow API calls this session
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  )
}
