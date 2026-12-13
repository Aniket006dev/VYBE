const express = require('express')
const eventController = require('../controllers/event-controller.cjs')
const bookingController = require('../controllers/booking-controller.cjs')
const { authenticate, requireRole } = require('../middleware/authenticate.cjs')
const validate = require('../middleware/validate.cjs')
const { addSeatsSchema, createEventSchema, searchQuerySchema, updateEventSchema } = require('../validators/event.cjs')
const { createBookingSchema } = require('../validators/booking.cjs')

const router = express.Router()
const adminOnly = [authenticate, requireRole('ADMIN')]

router.get('/search', validate(searchQuerySchema, 'query'), eventController.list)
router.get('/', validate(searchQuerySchema, 'query'), eventController.list)
router.post('/', ...adminOnly, validate(createEventSchema), eventController.create)
router.post('/:id/book', authenticate, requireRole('USER'), validate(createBookingSchema), bookingController.create)
router.post('/:id/add-seats', ...adminOnly, validate(addSeatsSchema), eventController.addSeats)
router.get('/:id', eventController.getById)
router.put('/:id', ...adminOnly, validate(updateEventSchema), eventController.update)
router.delete('/:id', ...adminOnly, eventController.remove)

module.exports = router
