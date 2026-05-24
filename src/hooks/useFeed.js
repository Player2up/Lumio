import { useState, useEffect, useCallback, useRef } from 'react'
import { fetchFeed } from '../lib/api'
import { isApproved } from '../lib/apiGate'
import { mockLessons } from '../lib/mockData'

const INITIAL_BATCH    = 1   // show first card ASAP
const BATCH_SIZE       = 3   // subsequent prefetch batches
const PREFETCH_THRESHOLD = 3
const MAX_SEEN_STORED  = 500
const LOAD_TIMEOUT_MS  = 4000 // show mock after this if still empty

const SEEN_KEY      = 'tokken_seen_ids'
const VISIT_KEY     = 'tokken_last_visit'
const CAT_VIEWS_KEY = 'tokken_category_views'

function loadSeen()      { try { return JSON.parse(localStorage.getItem(SEEN_KEY)      || '[]') } catch { return [] } }
function saveSeen(ids)   { try { localStorage.setItem(SEEN_KEY, JSON.stringify(ids.slice(-MAX_SEEN_STORED))) } catch {} }
function loadLastVisit() { return localStorage.getItem(VISIT_KEY) || null }
function saveLastVisit(ts) { try { localStorage.setItem(VISIT_KEY, ts) } catch {} }
function loadCatViews()  { try { return JSON.parse(localStorage.getItem(CAT_VIEWS_KEY) || '{}') } catch { return {} } }
function saveCatViews(v) { try { localStorage.setItem(CAT_VIEWS_KEY, JSON.stringify(v)) } catch {} }

export function useFeed(filterCategory = null) {
  const [lessons,    setLessons]    = useState([])
  const [loading,    setLoading]    = useState(true)
  const [generating, setGenerating] = useState(false)

  const inflightRef = useRef(0)
  const filterRef   = useRef(filterCategory)
  filterRef.current = filterCategory

  const sessionLastVisit = useRef(loadLastVisit())
  const seenRef          = useRef(loadSeen())

  const fetchBatch = useCallback(async (count = BATCH_SIZE) => {
    if (inflightRef.current > 0) return
    inflightRef.current = count
    setGenerating(true)

    try {
      const { lessons: incoming, meta } = await fetchFeed({
        seenIds:   seenRef.current,
        lastVisit: sessionLastVisit.current,
        category:  filterRef.current,
        count,
        noLive:    !isApproved(),
      })

      if (incoming.length > 0) {
        const ids = incoming.map(l => l.id)
        seenRef.current = [...seenRef.current, ...ids]
        saveSeen(seenRef.current)

        const views = loadCatViews()
        incoming.forEach(l => { if (l.category) views[l.category] = (views[l.category] || 0) + 1 })
        saveCatViews(views)

        setLessons(prev => [...prev, ...incoming])
      } else if ((meta?.storeTotal ?? 0) > 0) {
        // Store has content but user has seen it all — reset the cycle so the
        // next prefetch fetch starts fresh (no-op if already empty)
        seenRef.current = []
        saveSeen([])
      }

      // Always clear loading — even if we got 0 lessons (store exhausted)
      setLoading(false)
    } catch (err) {
      console.warn('Feed fetch failed:', err.message)
      setLoading(false)
      throw err   // re-throw so the useEffect .catch() can show mock data
    } finally {
      inflightRef.current = 0
      setGenerating(false)
    }
  }, [])

  useEffect(() => {
    saveLastVisit(new Date().toISOString())
    setLessons([])
    setLoading(true)
    inflightRef.current = 0

    // Safety net: if nothing has loaded after LOAD_TIMEOUT_MS, show first mock card
    const timeout = setTimeout(() => {
      setLessons(prev => {
        if (prev.length > 0) return prev
        setLoading(false)
        return [mockLessons[0]]
      })
    }, LOAD_TIMEOUT_MS)

    // Fetch just 1 card first so the user sees something immediately,
    // then immediately queue a full prefetch batch behind it.
    // After both resolve, if lessons is still empty (store exhausted + noLive)
    // kick off one more fetch now that seenIds have been reset — if THAT also
    // returns nothing, fall back to mock data.
    fetchBatch(INITIAL_BATCH)
      .then(() => fetchBatch(BATCH_SIZE))
      .then(() => fetchBatch(INITIAL_BATCH))   // retry after potential cycle-reset
      .then(() => {
        // Last-resort: if still empty show the first mock card
        setLessons(prev => {
          if (prev.length > 0) return prev
          setLoading(false)
          return [mockLessons[0]]
        })
      })
      .catch(() => {
        setLessons(prev => prev.length > 0 ? prev : [mockLessons[0]])
        setLoading(false)
      })
      .finally(() => clearTimeout(timeout))

    return () => clearTimeout(timeout)
  }, [filterCategory]) // eslint-disable-line react-hooks/exhaustive-deps

  const onCardChange = useCallback((currentIndex, totalLessons) => {
    const remaining = totalLessons - currentIndex - 1
    if (remaining <= PREFETCH_THRESHOLD && inflightRef.current === 0) {
      fetchBatch(BATCH_SIZE)
    }
  }, [fetchBatch])

  return { lessons, loading, generating, onCardChange }
}
