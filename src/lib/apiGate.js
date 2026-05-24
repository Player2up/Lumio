/**
 * API Gate — session-level guard for Anthropic API calls.
 *
 * Manual actions (Challenge, Generate) call requestApproval() which
 * shows a red confirmation modal the first time, then stays approved
 * for the rest of the session.
 *
 * Automatic feed live-generation is prevented by passing noLive:true
 * in useFeed — the store must be sufficient for testing.
 */

let _approved = false      // flips to true after first user approval
let _showModal = null      // injected by ApiGateModal via registerGate()

/** ApiGateModal registers its open-callback here on mount. */
export function registerGate(openFn) {
  _showModal = openFn
}

/** True after the user has approved at least once this session. */
export function isApproved() {
  return _approved
}

/** Called by the modal's Approve button. */
export function markApproved() {
  _approved = true
}

/**
 * Call before any Anthropic API request.
 * Resolves true  → proceed with the API call.
 * Resolves false → user cancelled; abort the action.
 */
export function requestApproval() {
  if (_approved) return Promise.resolve(true)
  if (!_showModal) {
    // Modal not registered yet (unlikely) — allow to avoid dead lock
    console.warn('[apiGate] modal not registered; allowing call')
    return Promise.resolve(true)
  }
  return new Promise(resolve => _showModal(resolve))
}
