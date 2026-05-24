import { motion } from 'framer-motion'

const MILESTONES = [7, 30, 100]

export default function StreakBadge({ streak }) {
  if (!streak || streak < 1) return null

  const isMilestone = MILESTONES.includes(streak)

  return (
    <motion.div
      className={`streak-badge ${isMilestone ? 'milestone' : ''}`}
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.4 }}
      title={`${streak}-day streak!`}
    >
      <span className="streak-fire">🔥</span>
      <span className="streak-count">{streak}</span>
    </motion.div>
  )
}
