const jwt = require('jsonwebtoken')

function getSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters')
  }
  return secret
}

function signAccessToken(user) {
  return jwt.sign({ sub: String(user._id), role: user.role }, getSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    issuer: 'vybe-api',
    audience: 'vybe-app',
  })
}

function verifyAccessToken(token) {
  return jwt.verify(token, getSecret(), { issuer: 'vybe-api', audience: 'vybe-app' })
}

module.exports = { signAccessToken, verifyAccessToken }
