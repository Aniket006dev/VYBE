const asyncHandler = require('../middleware/async-handler.cjs')
const adminService = require('../services/admin-service.cjs')

const overview = asyncHandler(async (_req, res) => {
  const data = await adminService.overview()
  res.status(200).json({ success: true, data })
})

const listEvents = asyncHandler(async (req, res) => {
  const data = await adminService.listEvents(req.validatedQuery)
  res.status(200).json({ success: true, data })
})

const listBookings = asyncHandler(async (req, res) => {
  const data = await adminService.listBookings(req.validatedQuery)
  res.status(200).json({ success: true, data })
})

module.exports = { overview, listEvents, listBookings }
