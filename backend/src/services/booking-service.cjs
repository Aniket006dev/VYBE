const crypto = require('crypto')
const mongoose = require('mongoose')
const Booking = require('../models/booking.cjs')
const Event = require('../models/event.cjs')

function httpError(status, code, message) {
  const error = new Error(message)
  error.status = status
  error.code = code
  return error
}

function makeBookingRef() {
  return `VYB-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
}

async function book(userId, eventId, tickets) {
  if (!mongoose.isValidObjectId(eventId)) throw httpError(400, 'INVALID_ID', 'The supplied event identifier is invalid')

  const session = await mongoose.startSession()
  let booking
  try {
    await session.withTransaction(async () => {
      const event = await Event.findOneAndUpdate(
        { _id: eventId, dateTime: { $gt: new Date() }, availableSeats: { $gte: tickets } },
        { $inc: { availableSeats: -tickets } },
        { new: true, session },
      )

      if (!event) {
        const existingEvent = await Event.findById(eventId).session(session)
        if (!existingEvent) throw httpError(404, 'NOT_FOUND', 'Event not found')
        if (existingEvent.dateTime <= new Date()) throw httpError(409, 'EVENT_STARTED', 'Tickets cannot be booked after the event has started')
        throw httpError(409, 'INSUFFICIENT_SEATS', 'There are not enough seats available')
      }

      const totalPrice = Number((event.ticketPrice * tickets).toFixed(2))
      const [createdBooking] = await Booking.create([{
        bookingRef: makeBookingRef(),
        userId,
        eventId: event._id,
        tickets,
        totalPrice,
        ticketPriceAtBooking: event.ticketPrice,
        status: 'CONFIRMED',
      }], { session })
      booking = createdBooking
    })
    return booking.toObject()
  } finally {
    await session.endSession()
  }
}

async function listForUser(userId) {
  return Booking.find({ userId })
    .populate('eventId', 'name venue dateTime image category')
    .sort({ bookingDate: -1 })
    .lean()
}

async function cancel(userId, bookingId) {
  if (!mongoose.isValidObjectId(bookingId)) throw httpError(400, 'INVALID_ID', 'The supplied booking identifier is invalid')

  const session = await mongoose.startSession()
  let booking
  try {
    await session.withTransaction(async () => {
      const confirmedBooking = await Booking.findOneAndUpdate(
        { _id: bookingId, userId, status: 'CONFIRMED' },
        { $set: { status: 'CANCELLED' } },
        { new: true, session },
      )

      if (!confirmedBooking) {
        const existingBooking = await Booking.findOne({ _id: bookingId, userId }).session(session)
        if (!existingBooking) throw httpError(404, 'NOT_FOUND', 'Booking not found')
        throw httpError(409, 'BOOKING_NOT_CONFIRMED', 'This booking has already been cancelled')
      }

      const event = await Event.findOneAndUpdate(
        { _id: confirmedBooking.eventId, dateTime: { $gt: new Date() } },
        { $inc: { availableSeats: confirmedBooking.tickets } },
        { new: true, session },
      )
      if (!event) {
        const existingEvent = await Event.findById(confirmedBooking.eventId).session(session)
        if (!existingEvent) throw httpError(409, 'EVENT_UNAVAILABLE', 'The event is unavailable, so this booking cannot be cancelled')
        throw httpError(409, 'EVENT_STARTED', 'This booking cannot be cancelled after the event has started')
      }
      if (event.availableSeats > event.totalSeats) {
        throw httpError(409, 'SEAT_INTEGRITY_ERROR', 'Cancellation would exceed the event seat capacity')
      }
      booking = confirmedBooking
    })
    return booking.toObject()
  } finally {
    await session.endSession()
  }
}

module.exports = { book, listForUser, cancel, makeBookingRef }
