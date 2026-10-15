const ALLOWED_ORIGINS = [
  process.env.ALLOWED_ORIGIN,
  'https://vintagestuff.vercel.app',
  'https://mjbosco.com',
  'https://www.mjbosco.com',
  'http://localhost:3000',
  'http://localhost:3333',
].filter(Boolean)

export function checkCsrf(req, res) {
  const origin = req.headers['origin'] || req.headers['referer'] || ''
  if (!origin) return true // Allow if no origin/referer is sent (e.g. server-to-server or direct requests)

  let originHost = ''
  try {
    originHost = new URL(origin).hostname
  } catch (e) {
    // If not a valid URL, try simple matching
    originHost = origin
  }

  const isAllowed = ALLOWED_ORIGINS.some((allowed) => {
    try {
      const allowedHost = new URL(allowed).hostname
      return originHost === allowedHost
    } catch (e) {
      return origin.startsWith(allowed)
    }
  })

  if (!isAllowed) {
    res.status(403).json({ message: 'Forbidden: Invalid origin.' })
    return false
  }

  return true
}
