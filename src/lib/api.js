export async function importLessons(lessons) {
  const res = await fetch('/api/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lessons }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || `Import failed: ${res.status}`)
  }
  return res.json()
}

export async function generateChallenge(lesson) {
  const res = await fetch('/api/challenge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title:    lesson.title,
      hook:     lesson.hook,
      script:   lesson.script,
      keywords: lesson.keywords,
      category: lesson.category,
    }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.details || `Challenge request failed: ${res.status}`)
  }
  return res.json()
}

export async function generateLesson(params = {}) {
  const res = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.details || `Request failed: ${res.status}`)
  }
  return res.json()
}

export async function fetchFeed({ seenIds = [], lastVisit = null, category = null, count = 3, noLive = false } = {}) {
  const res = await fetch('/api/feed', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ seenIds, lastVisit, category, count, noLive }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.details || `Feed request failed: ${res.status}`)
  }
  return res.json()
}
