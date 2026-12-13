const express = require('express')
const adminController = require('../controllers/admin-controller.cjs')
const { authenticate, requireRole } = require('../middleware/authenticate.cjs')
const validate = require('../middleware/validate.cjs')
const { bookingListSchema, eventListSchema } = require('../validators/admin.cjs')

const router = express.Router()
router.use(authenticate)
router.get('/overview', requireRole('ADMIN'), adminController.overview)
router.get('/events', requireRole('ADMIN'), validate(eventListSchema, 'query'), adminController.listEvents)
router.get('/bookings', requireRole('ADMIN'), validate(bookingListSchema, 'query'), adminController.listBookings)

module.exports = router
