const Event = require('../models/event.cjs')
const Booking = require('../models/booking.cjs')

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function eventStatusFilter(status, now) {
  if (status === 'PAST') return { dateTime: { $lte: now } }
  if (status === 'SOLD_OUT') return { dateTime: { $gt: now }, availableSeats: 0 }
  if (status === 'UPCOMING') return { dateTime: { $gt: now }, availableSeats: { $gt: 0 } }
  return null
}

async function overview() {
  const now = new Date()
  const [totalEvents, upcomingEvents, seatTotals, confirmedBookings, bookingTotals] = await Promise.all([
    Event.countDocuments(),
    Event.countDocuments({ dateTime: { $gt: now } }),
    Event.aggregate([{ $group: { _id: null, seats: { $sum: '$availableSeats' } } }]),
    Booking.countDocuments({ status: 'CONFIRMED' }),
    Booking.aggregate([
      { $match: { status: 'CONFIRMED' } },
      { $group: { _id: null, tickets: { $sum: '$tickets' }, revenue: { $sum: '$totalPrice' } } },
    ]),
  ])
  return {
    totalEvents,
    upcomingEvents,
    confirmedBookings,
    ticketsSold: bookingTotals[0]?.tickets || 0,
    totalAvailableSeats: seatTotals[0]?.seats || 0,
    confirmedBookingValue: bookingTotals[0]?.revenue || 0,
  }
}

async function listEvents(query) {
  const now = new Date()
  const filter = {}
  const statusFilter = eventStatusFilter(query.status, now)
  if (statusFilter) Object.assign(filter, statusFilter)
  if (query.q) {
    const text = { $regex: escapeRegex(query.q), $options: 'i' }
    filter.$or = [{ name: text }, { venue: text }, { category: text }, { eventCode: text }]
  }
  const skip = (query.page - 1) * query.limit
  const [events, total] = await Promise.all([
    Event.find(filter).sort({ dateTime: 1 }).skip(skip).limit(query.limit).lean(),
    Event.countDocuments(filter),
  ])
  return { events, pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) } }
}

async function listBookings(query) {
  const match = {}
  if (query.status) match.status = query.status
  const text = query.q ? { $regex: escapeRegex(query.q), $options: 'i' } : null
  const pipeline = [
    { $lookup: { from: 'users', localField: 'userId', foreignField: '_id', as: 'user' } },
    { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
    { $lookup: { from: 'events', localField: 'eventId', foreignField: '_id', as: 'event' } },
    { $unwind: { path: '$event', preserveNullAndEmptyArrays: true } },
  ]
  if (text) {
    match.$or = [
      { bookingRef: text },
      { 'user.fullName': text },
      { 'user.email': text },
      { 'event.name': text },
    ]
  }
  if (Object.keys(match).length) pipeline.push({ $match: match })
  pipeline.push(
    { $sort: { bookingDate: -1 } },
    { $facet: {
      bookings: [
        { $skip: (query.page - 1) * query.limit },
        { $limit: query.limit },
        { $project: {
          bookingRef: 1, tickets: 1, totalPrice: 1, ticketPriceAtBooking: 1, bookingDate: 1, status: 1,
          user: { fullName: '$user.fullName', email: '$user.email' },
          event: { _id: '$event._id', name: '$event.name', venue: '$event.venue', dateTime: '$event.dateTime', image: '$event.image' },
        } },
      ],
      metadata: [{ $count: 'total' }],
    } },
  )
  const [result] = await Booking.aggregate(pipeline)
  const total = result?.metadata[0]?.total || 0
  return { bookings: result?.bookings || [], pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) } }
}

module.exports = { overview, listEvents, listBookings }
