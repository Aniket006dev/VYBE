const mongoose = require('mongoose')

const eventSchema = new mongoose.Schema({
  eventCode: { type: String, required: true, unique: true, trim: true, uppercase: true, maxlength: 32 },
  name: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, required: true, trim: true, maxlength: 10000 },
  venue: { type: String, required: true, trim: true, maxlength: 200 },
  category: { type: String, required: true, trim: true, maxlength: 80, index: true },
  dateTime: { type: Date, required: true, index: true },
  ticketPrice: { type: Number, required: true, min: 0 },
  totalSeats: { type: Number, required: true, min: 1 },
  availableSeats: { type: Number, required: true, min: 0 },
  image: { type: String, required: true, trim: true },
}, { timestamps: true })

eventSchema.index({ name: 'text', venue: 'text', category: 'text' })
eventSchema.index({ dateTime: 1, category: 1 })

module.exports = mongoose.models.Event || mongoose.model('Event', eventSchema)
