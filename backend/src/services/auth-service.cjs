const User = require('../models/user.cjs')
const { signAccessToken } = require('../utils/jwt.cjs')

function publicUser(user) {
  return { id: String(user._id), fullName: user.fullName, email: user.email, role: user.role }
}

async function register(input) {
  const user = await User.create({ fullName: input.fullName, email: input.email, password: input.password })
  return { user: publicUser(user), accessToken: signAccessToken(user) }
}

async function login(input) {
  const user = await User.findOne({ email: input.email }).select('+passwordHash')
  if (!user || !(await user.verifyPassword(input.password))) {
    const error = new Error('Email or password is incorrect')
    error.status = 401
    error.code = 'INVALID_CREDENTIALS'
    throw error
  }
  return { user: publicUser(user), accessToken: signAccessToken(user) }
}

module.exports = { register, login, publicUser }
