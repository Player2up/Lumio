import { motion } from 'framer-motion'

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.18, delayChildren: 0.1 } },
}

const item = {
  hidden:  { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
}

export default function CardOverlay({ lesson, isInView, accentColor }) {
  return (
    <div className="card-overlay">
      <motion.div
        variants={container}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
      >
        <motion.div variants={item} className="badge-row">
          <span className="badge" style={{ background: accentColor }}>
            {lesson.category}
          </span>
          <span className="badge badge-difficulty">
            {lesson.difficulty}
          </span>
          {lesson.featured && (
            <span className="badge badge-featured">⭐ Today&apos;s Pick</span>
          )}
          {lesson.isNew && !lesson.featured && (
            <span className="badge badge-new">New</span>
          )}
        </motion.div>

        <motion.h2 variants={item} className="hook-text">
          {lesson.hook}
        </motion.h2>

        <motion.p variants={item} className="script-text">
          {lesson.script}
        </motion.p>

        <motion.div variants={item} className="keywords-row">
          {lesson.keywords.map(kw => (
            <span key={kw} className="keyword-chip">{kw}</span>
          ))}
        </motion.div>
      </motion.div>
    </div>
  )
}
