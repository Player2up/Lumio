import { motion } from 'framer-motion'

export default function EmptyFeed({ category, onGenerate }) {
  return (
    <div className="empty-feed">
      <motion.div
        className="empty-icon"
        animate={{ y: [0, -10, 0], scale: [1, 1.06, 1] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        🌱
      </motion.div>
      <h2 className="empty-title">
        {category ? `No ${category} stories yet` : 'Nothing here yet'}
      </h2>
      <p className="empty-body">
        {category
          ? `Grow the first ${category} story — it only takes a moment.`
          : 'Something went quiet. Try refreshing or explore a new category.'}
      </p>
      {onGenerate && (
        <button className="empty-btn" onClick={onGenerate}>
          🌱 Grow one
        </button>
      )}
    </div>
  )
}
