require('dotenv').config()
const mongoose = require('mongoose')
const User = require('../src/models/user.cjs')

async function seedAdmin() {
  const { MONGODB_URI, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_ADMIN_NAME = 'VYBE Administrator' } = process.env
  if (!MONGODB_URI || !SEED_ADMIN_EMAIL || !SEED_ADMIN_PASSWORD) {
    throw new Error('Set MONGODB_URI, SEED_ADMIN_EMAIL, and SEED_ADMIN_PASSWORD before running this script')
  }
  if (SEED_ADMIN_PASSWORD.length < 12) throw new Error('Seed admin password must contain at least 12 characters')
  await mongoose.connect(MONGODB_URI)
  const email = SEED_ADMIN_EMAIL.toLowerCase().trim()
  const existing = await User.findOne({ email })
  if (existing) {
    if (existing.role !== 'ADMIN') throw new Error('The configured seed email already belongs to a non-admin user')
    console.log(`Admin account ${email} already exists; no changes made.`)
    return
  }
  await User.create({ fullName: SEED_ADMIN_NAME, email, password: SEED_ADMIN_PASSWORD, role: 'ADMIN' })
  console.log(`Created admin account ${email}.`)
}

seedAdmin()
  .catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect()
  })
