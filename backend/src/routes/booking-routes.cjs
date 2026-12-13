const express = require('express')
const bookingController = require('../controllers/booking-controller.cjs')
const { authenticate } = require('../middleware/authenticate.cjs')

const router = express.Router()
router.use(authenticate)
router.get('/me', bookingController.listMine)
router.post('/:id/cancel', bookingController.cancel)

module.exports = router
