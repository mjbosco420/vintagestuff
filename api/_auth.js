import crypto from 'crypto'

// The signing key is the server env var, read as-is (same value as before, so existing logins stay valid).
// No hardcoded fallback: without the env var nothing can be signed and nothing verifies (fail closed).
const getSecret = () => process.env.SANITY_SECRET_API_TOKEN || null

// Generate standard HS256 JWT
export function generateToken(payload) {
  const secret = getSecret()
  if (!secret) throw new Error('Server configuration error: missing SANITY_SECRET_API_TOKEN.')

  const header = { alg: 'HS256', typ: 'JWT' }
  const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url')
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url')

  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64url')
    
  return `${encodedHeader}.${encodedPayload}.${signature}`
}

// Verify HS256 JWT
export function verifyToken(token) {
  const secret = getSecret()
  if (!secret || !token) return null
  const parts = token.split('.')
  if (parts.length !== 3) return null

  const [encodedHeader, encodedPayload, signature] = parts

  const validSignature = crypto
    .createHmac('sha256', secret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64url')
    
  if (signature !== validSignature) return null
  
  try {
    const payloadJson = Buffer.from(encodedPayload, 'base64url').toString('utf8')
    return JSON.parse(payloadJson)
  } catch (error) {
    return null
  }
}

// Helper to check Auth in handlers
export function checkAuth(req, res) {
  const authHeader = req.headers['authorization']
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Unauthorized: Missing or invalid token.' })
    return null
  }
  
  const token = authHeader.split(' ')[1]
  const decoded = verifyToken(token)
  
  if (!decoded) {
    res.status(401).json({ message: 'Unauthorized: Invalid or expired token.' })
    return null
  }
  
  return decoded
}
