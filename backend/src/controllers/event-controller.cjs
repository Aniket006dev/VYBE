const asyncHandler = require('../middleware/async-handler.cjs')
const eventService = require('../services/event-service.cjs')

const list = asyncHandler(async (req, res) => {
  const data = await eventService.listUpcoming(req.validatedQuery || req.query)
  res.status(200).json({ success: true, data })
})

const getById = asyncHandler(async (req, res) => {
  const event = await eventService.getById(req.params.id)
  res.status(200).json({ success: true, data: { event } })
})

const create = asyncHandler(async (req, res) => {
  const event = await eventService.create(req.body)
  res.status(201).json({ success: true, data: { event } })
})

const update = asyncHandler(async (req, res) => {
  const event = await eventService.update(req.params.id, req.body)
  res.status(200).json({ success: true, data: { event } })
})

const addSeats = asyncHandler(async (req, res) => {
  const event = await eventService.addSeats(req.params.id, req.body.seats)
  res.status(200).json({ success: true, data: { event } })
})

const remove = asyncHandler(async (req, res) => {
  await eventService.remove(req.params.id)
  res.status(204).end()
})

module.exports = { list, getById, create, update, addSeats, remove }
