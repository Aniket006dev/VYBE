const asyncHandler = require('../middleware/async-handler.cjs')
const bookingService = require('../services/booking-service.cjs')

const create = asyncHandler(async (req, res) => {
  const booking = await bookingService.book(req.user._id, req.params.id, req.body.tickets)
  res.status(201).json({ success: true, data: { booking } })
})

const listMine = asyncHandler(async (req, res) => {
  const bookings = await bookingService.listForUser(req.user._id)
  res.status(200).json({ success: true, data: { bookings } })
})

const cancel = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancel(req.user._id, req.params.id)
  res.status(200).json({ success: true, data: { booking } })
})

module.exports = { create, listMine, cancel }
