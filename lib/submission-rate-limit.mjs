const attempts = new Map()
const WINDOW_MS = 10 * 60 * 1000
const LIMIT = 5

export function checkSubmissionRateLimit(key) {
  const now = Date.now()
  const recent = (attempts.get(key) ?? []).filter((timestamp) => now - timestamp < WINDOW_MS)
  if (recent.length >= LIMIT) {
    attempts.set(key, recent)
    return false
  }
  recent.push(now)
  attempts.set(key, recent)
  return true
}
