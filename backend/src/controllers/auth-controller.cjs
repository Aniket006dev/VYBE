const asyncHandler = require('../middleware/async-handler.cjs')
const authService = require('../services/auth-service.cjs')

const register = asyncHandler(async (req, res) => {
  const data = await authService.register(req.body)
  res.status(201).json({ success: true, data })
})

const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body)
  res.status(200).json({ success: true, data })
})

const me = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: { user: authService.publicUser(req.user) } })
})

module.exports = { register, login, me }
