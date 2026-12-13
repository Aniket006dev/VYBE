const express = require('express')
const authController = require('../controllers/auth-controller.cjs')
const { authenticate } = require('../middleware/authenticate.cjs')
const validate = require('../middleware/validate.cjs')
const { loginSchema, registerSchema } = require('../validators/auth.cjs')

const router = express.Router()

router.post('/register', validate(registerSchema), authController.register)
router.post('/login', validate(loginSchema), authController.login)
router.get('/me', authenticate, authController.me)

module.exports = router
