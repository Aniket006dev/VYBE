const { z } = require('zod')

const eventFields = {
  eventCode: z.string().trim().min(3).max(32).regex(/^[A-Za-z0-9_-]+$/).transform((value) => value.toUpperCase()),
  name: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(10000),
  venue: z.string().trim().min(2).max(200),
  category: z.string().trim().min(2).max(80),
  dateTime: z.coerce.date().refine((value) => value.getTime() > Date.now(), 'Event must be in the future'),
  ticketPrice: z.coerce.number().finite().min(0).max(1000000),
  totalSeats: z.coerce.number().int().min(1).max(1000000),
  image: z.string().trim().url().max(2048).refine((value) => /^https?:\/\//i.test(value), 'Image must use HTTP or HTTPS'),
}

const createEventSchema = z.object(eventFields)
const updateEventSchema = z.object({
  name: eventFields.name.optional(),
  description: eventFields.description.optional(),
  venue: eventFields.venue.optional(),
  category: eventFields.category.optional(),
  dateTime: eventFields.dateTime.optional(),
  ticketPrice: eventFields.ticketPrice.optional(),
  image: eventFields.image.optional(),
}).refine((value) => Object.keys(value).length > 0, 'At least one editable field is required')

const searchQuerySchema = z.object({
  q: z.string().trim().max(160).optional(),
  name: z.string().trim().max(160).optional(),
  venue: z.string().trim().max(200).optional(),
  category: z.string().trim().max(80).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sort: z.enum(['date_asc', 'date_desc', 'price_asc', 'price_desc', 'newest']).default('date_asc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
}).refine((value) => !value.from || !value.to || value.from <= value.to, {
  path: ['to'], message: 'The end date must be on or after the start date',
}).refine((value) => value.minPrice === undefined || value.maxPrice === undefined || value.minPrice <= value.maxPrice, {
  path: ['maxPrice'], message: 'Maximum price must be at least the minimum price',
})

const addSeatsSchema = z.object({
  seats: z.coerce.number().int().positive().max(1000000),
})

module.exports = { createEventSchema, updateEventSchema, searchQuerySchema, addSeatsSchema }
