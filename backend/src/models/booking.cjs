const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema({
  bookingRef: { type: String, required: true, unique: true, immutable: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  tickets: { type: Number, required: true, min: 1, validate: Number.isInteger },
  totalPrice: { type: Number, required: true, min: 0, immutable: true },
  ticketPriceAtBooking: { type: Number, required: true, min: 0, immutable: true },
  bookingDate: { type: Date, required: true, default: Date.now, index: true, immutable: true },
  status: { type: String, enum: ['CONFIRMED', 'CANCELLED'], default: 'CONFIRMED', required: true, index: true },
}, { timestamps: true })

bookingSchema.index({ userId: 1, bookingDate: -1 })
bookingSchema.index({ eventId: 1, status: 1 })

module.exports = mongoose.models.Booking || mongoose.model('Booking', bookingSchema)
