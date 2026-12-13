const { ZodError } = require('zod')

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source])
    if (!result.success) {
      return next(new ZodError(result.error.issues))
    }
    if (source === 'query') {
      req.validatedQuery = result.data
    } else {
      req[source] = result.data
    }
    return next()
  }
}

module.exports = validate
