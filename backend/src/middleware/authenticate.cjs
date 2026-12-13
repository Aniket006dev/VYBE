const User = require('../models/user.cjs')
const { verifyAccessToken } = require('../utils/jwt.cjs')

async function authenticate(req, res, next) {
  const [scheme, token, extra] = (req.get('authorization') || '').split(' ')
  if (scheme !== 'Bearer' || !token || extra) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHENTICATED', message: 'A valid bearer token is required' } })
  }
  try {
    const claims = verifyAccessToken(token)
    const user = await User.findById(claims.sub)
    if (!user) {
      return res.status(401).json({ success: false, error: { code: 'UNAUTHENTICATED', message: 'The account for this token no longer exists' } })
    }
    req.user = user
    return next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, error: { code: 'UNAUTHENTICATED', message: 'The access token is invalid or expired' } })
    }
    return next(error)
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'You do not have permission to perform this action' } })
    }
    return next()
  }
}

module.exports = { authenticate, requireRole }
