const cors = require('cors')
const express = require('express')
const rateLimit = require('express-rate-limit')
const helmet = require('helmet')
const swaggerUi = require('swagger-ui-express')
const authRoutes = require('./routes/auth-routes.cjs')
const eventRoutes = require('./routes/event-routes.cjs')
const bookingRoutes = require('./routes/booking-routes.cjs')
const adminRoutes = require('./routes/admin-routes.cjs')
const errorHandler = require('./middleware/error-handler.cjs')

const app = express()
app.disable('x-powered-by')
app.use(helmet())
const allowedOrigins = process.env.CLIENT_ORIGIN?.split(',').map((origin) => origin.trim()).filter(Boolean)
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || (allowedOrigins && allowedOrigins.includes(origin))) return callback(null, true)
    if (!allowedOrigins && process.env.NODE_ENV !== 'production') return callback(null, true)
    return callback(null, false)
  },
}))
app.use(express.json({ limit: '32kb' }))
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }))

app.get('/api/health', (_req, res) => res.status(200).json({ success: true, data: { status: 'ok' } }))
app.use('/api/auth', authRoutes)
app.use('/api/events', eventRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(require('./openapi.cjs')))

app.use((_req, res) => res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Route not found' } }))
app.use(errorHandler)

module.exports = app
