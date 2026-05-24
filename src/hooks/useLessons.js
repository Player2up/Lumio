import { useState, useEffect } from 'react'
import { generateLesson } from '../lib/api'
import { mockLessons } from '../lib/mockData'

const INITIAL_CATEGORIES = ['Science', 'History', 'Philosophy']

export function useLessons(filterCategory = null) {
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLessons([])
    setLoading(true)
    setError(null)

    const cats = filterCategory
      ? [filterCategory, filterCategory, filterCategory]
      : INITIAL_CATEGORIES

    // Generate all 3 in parallel; add each to feed as it resolves
    let firstArrived = false

    Promise.all(
      cats.map(category =>
        generateLesson({ category, difficulty: 'intermediate' })
          .then(lesson => {
            if (cancelled) return
            setLessons(prev => [...prev, lesson])
            if (!firstArrived) {
              firstArrived = true
              setLoading(false)
            }
          })
          .catch(err => {
            if (cancelled) return
            console.warn('Lesson generation failed, using fallback:', err.message)
          })
      )
    ).then(() => {
      if (!cancelled) {
        // If nothing loaded at all, fall back to mock data
        setLessons(prev => {
          if (prev.length === 0) {
            setError(new Error('All generations failed — showing demo content'))
            return mockLessons
          }
          return prev
        })
        setLoading(false)
      }
    })

    return () => { cancelled = true }
  }, [filterCategory])

  return { lessons, loading, error }
}
