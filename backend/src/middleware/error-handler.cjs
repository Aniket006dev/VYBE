const { ZodError } = require('zod')

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  if (error instanceof ZodError) {
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Request validation failed', details: error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })) },
    })
  }

  if (error?.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'value'
    return res.status(409).json({ success: false, error: { code: 'DUPLICATE_VALUE', message: `An item with this ${field} already exists`, field } })
  }

  if (error?.name === 'CastError') {
    return res.status(400).json({ success: false, error: { code: 'INVALID_ID', message: 'The supplied identifier is invalid' } })
  }

  if (error?.name === 'ValidationError') {
    return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'The supplied data is invalid', details: Object.values(error.errors).map((item) => ({ field: item.path, message: item.message })) } })
  }

  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, error: { code: 'INVALID_JSON', message: 'Request body contains invalid JSON' } })
  }

  if (error?.code === 20 || (error?.name === 'MongoServerError' && /transaction numbers are only allowed/i.test(error.message || ''))) {
    return res.status(503).json({ success: false, error: { code: 'TRANSACTIONS_REQUIRED', message: 'Booking operations require MongoDB running as a replica set or through MongoDB Atlas' } })
  }

  if (Number.isInteger(error?.status) && error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({
      success: false,
      error: { code: error.code || 'REQUEST_ERROR', message: error.message },
    })
  }

  console.error(error)
  return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'An unexpected server error occurred' } })
}

module.exports = errorHandler
