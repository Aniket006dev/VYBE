const mongoose = require('mongoose')
const Event = require('../models/event.cjs')
const Booking = require('../models/booking.cjs')

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildSearchFilter(query) {
  const filter = { dateTime: { $gte: new Date() } }
  const addTextFilter = (field, value) => {
    if (value) filter[field] = { $regex: escapeRegex(value), $options: 'i' }
  }

  if (query.q) {
    const text = { $regex: escapeRegex(query.q), $options: 'i' }
    filter.$or = [{ name: text }, { venue: text }, { category: text }]
  }
  addTextFilter('name', query.name)
  addTextFilter('venue', query.venue)
  addTextFilter('category', query.category)
  if (query.from || query.to) {
    filter.dateTime = { ...filter.dateTime }
    if (query.from) filter.dateTime.$gte = new Date(Math.max(filter.dateTime.$gte.getTime(), query.from.getTime()))
    if (query.to) filter.dateTime.$lte = query.to
  }
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.ticketPrice = {}
    if (query.minPrice !== undefined) filter.ticketPrice.$gte = query.minPrice
    if (query.maxPrice !== undefined) filter.ticketPrice.$lte = query.maxPrice
  }
  return filter
}

const sortOptions = {
  date_asc: { dateTime: 1 },
  date_desc: { dateTime: -1 },
  price_asc: { ticketPrice: 1, dateTime: 1 },
  price_desc: { ticketPrice: -1, dateTime: 1 },
  newest: { createdAt: -1 },
}

async function listUpcoming(query) {
  const filter = buildSearchFilter(query)
  const skip = (query.page - 1) * query.limit
  const [events, total] = await Promise.all([
    Event.find(filter).sort(sortOptions[query.sort]).skip(skip).limit(query.limit).lean(),
    Event.countDocuments(filter),
  ])
  return {
    events,
    pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) },
  }
}

async function create(input) {
  return Event.create({ ...input, eventCode: input.eventCode.toUpperCase(), availableSeats: input.totalSeats })
}

async function getById(id) {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error('The supplied event identifier is invalid')
    error.status = 400
    error.code = 'INVALID_ID'
    throw error
  }
  const event = await Event.findById(id).lean()
  if (!event) {
    const error = new Error('Event not found')
    error.status = 404
    error.code = 'NOT_FOUND'
    throw error
  }
  return event
}

async function update(id, input) {
  if (!mongoose.isValidObjectId(id)) return getById(id)
  const event = await Event.findByIdAndUpdate(id, { $set: input }, { new: true, runValidators: true }).lean()
  if (!event) {
    const error = new Error('Event not found')
    error.status = 404
    error.code = 'NOT_FOUND'
    throw error
  }
  return event
}

async function addSeats(id, seats) {
  if (!mongoose.isValidObjectId(id)) return getById(id)
  const event = await Event.findOneAndUpdate(
    { _id: id, totalSeats: { $lte: 1000000 - seats } },
    { $inc: { totalSeats: seats, availableSeats: seats } },
    { new: true, runValidators: true },
  ).lean()
  if (!event) {
    if (await Event.exists({ _id: id })) {
      const error = new Error('Adding these seats would exceed the event seat limit')
      error.status = 409
      error.code = 'SEAT_LIMIT_EXCEEDED'
      throw error
    }
    const error = new Error('Event not found')
    error.status = 404
    error.code = 'NOT_FOUND'
    throw error
  }
  return event
}

async function remove(id) {
  if (!mongoose.isValidObjectId(id)) return getById(id)
  const hasConfirmedBookings = await Booking.exists({ eventId: id, status: 'CONFIRMED' })
  if (hasConfirmedBookings) {
    const error = new Error('Events with confirmed bookings cannot be deleted')
    error.status = 409
    error.code = 'EVENT_HAS_BOOKINGS'
    throw error
  }
  const event = await Event.findByIdAndDelete(id)
  if (!event) {
    const error = new Error('Event not found')
    error.status = 404
    error.code = 'NOT_FOUND'
    throw error
  }
}

module.exports = { listUpcoming, create, getById, update, addSeats, remove, buildSearchFilter }
