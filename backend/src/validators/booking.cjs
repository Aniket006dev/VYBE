const { z } = require('zod')

const createBookingSchema = z.object({
  tickets: z.coerce.number().int().positive().max(1000000),
})

module.exports = { createBookingSchema }
