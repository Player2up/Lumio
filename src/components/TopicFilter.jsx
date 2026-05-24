import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CATEGORY_COLORS } from '../lib/constants'

export default function TopicFilter({ activeCategory, onSelect }) {
  const [categories, setCategories] = useState([])

  useEffect(() => {
    fetch('/api/categories')
      .then(r => r.json())
      .then(data => setCategories(data.categories || []))
      .catch(() => {})
  }, [])

  const topics = [
    { label: 'All', value: null, color: '#ffffff' },
    ...categories.map(cat => ({
      label: cat,
      value: cat,
      color: CATEGORY_COLORS[cat] || 'rgba(255,255,255,0.6)',
    })),
  ]

  return (
    <div className="topic-filter">
      {topics.map((topic, i) => {
        const isActive = activeCategory === topic.value
        return (
          <motion.button
            key={topic.label}
            className={`topic-chip ${isActive ? 'active' : ''}`}
            style={{ '--chip-color': topic.color }}
            onClick={() => onSelect(topic.value)}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04, duration: 0.3, ease: 'easeOut' }}
            whileTap={{ scale: 0.93 }}
          >
            {topic.label}
          </motion.button>
        )
      })}
    </div>
  )
}
