const { z } = require('zod')

const passwordSchema = z.string()
  .min(10, 'Password must contain at least 10 characters')
  .max(72, 'Password must contain no more than 72 characters')
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password must not exceed bcrypt’s 72-byte limit')
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/[0-9]/, 'Password must contain a number')

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((value) => value.password === value.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match',
})

const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(72),
})

module.exports = { registerSchema, loginSchema }
