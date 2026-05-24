import { useRef, useEffect } from 'react'
import LessonCard from './LessonCard'
import EmptyFeed from './EmptyFeed'
import { useFeed } from '../hooks/useFeed'

function SkeletonCard() {
  return (
    <div className="lesson-card" style={{ '--accent': '#111118' }}>
      <div className="skeleton-content">
        <div className="skeleton-badge" />
        <div className="skeleton-hook" />
        <div className="skeleton-hook short" />
        <div className="skeleton-body" />
        <div className="skeleton-body" />
        <div className="skeleton-body short" />
      </div>
    </div>
  )
}

export default function Feed({
  filterCategory = null,
  bonusLessons   = [],
  onRabbitHole,
  onOpenGenerator,
  streak         = 0,
}) {
  const { lessons, loading, generating, onCardChange } = useFeed(filterCategory)
  const feedRef    = useRef(null)
  const allLessons = [...bonusLessons, ...lessons]

  useEffect(() => {
    const container = feedRef.current
    if (!container) return
    const handleScroll = () => {
      const currentIndex = Math.round(container.scrollTop / window.innerHeight)
      const mainIndex    = Math.max(0, currentIndex - bonusLessons.length)
      onCardChange(mainIndex, lessons.length)
    }
    container.addEventListener('scroll', handleScroll, { passive: true })
    return () => container.removeEventListener('scroll', handleScroll)
  }, [lessons.length, bonusLessons.length, onCardChange])

  // Scroll to top when category changes
  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [filterCategory])

  // Empty state — loaded but nothing to show
  const isEmpty = !loading && !generating && allLessons.length === 0

  return (
    <div className="feed-container" ref={feedRef}>
      {allLessons.map((lesson, index) => (
        <LessonCard
          key={lesson.id}
          lesson={lesson}
          index={index}
          onRabbitHole={onRabbitHole}
          streak={streak}
        />
      ))}
      {(loading || generating) && <SkeletonCard />}
      {isEmpty && (
        <EmptyFeed
          category={filterCategory}
          onGenerate={onOpenGenerator}
        />
      )}
    </div>
  )
}
