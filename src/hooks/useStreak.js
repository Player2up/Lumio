import { useState } from 'react'

const STREAK_KEY = 'tokken_streak'
const ACTIVE_KEY = 'tokken_last_active'

export function useStreak() {
  const [streak] = useState(() => {
    const today     = new Date().toDateString()  // "Sun May 25 2026"
    const lastActive = localStorage.getItem(ACTIVE_KEY)
    const stored     = parseInt(localStorage.getItem(STREAK_KEY) || '0', 10)

    // Already counted today — return existing value
    if (lastActive === today) return stored

    const yesterday = new Date(Date.now() - 86_400_000).toDateString()
    const newStreak = !lastActive
      ? 1                                // first ever visit
      : lastActive === yesterday
        ? stored + 1                     // consecutive day — extend streak
        : 1                              // gap — reset streak

    try {
      localStorage.setItem(STREAK_KEY, String(newStreak))
      localStorage.setItem(ACTIVE_KEY, today)
    } catch {}

    return newStreak
  })

  return streak
}
