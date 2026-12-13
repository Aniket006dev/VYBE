const { z } = require('zod')

const eventListSchema = z.object({
  q: z.string().trim().max(160).optional(),
  status: z.enum(['UPCOMING', 'SOLD_OUT', 'PAST']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

const bookingListSchema = z.object({
  q: z.string().trim().max(160).optional(),
  status: z.enum(['CONFIRMED', 'CANCELLED']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

module.exports = { eventListSchema, bookingListSchema }
