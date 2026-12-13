const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254, index: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['USER', 'ADMIN'], default: 'USER', required: true },
}, { timestamps: true })

userSchema.virtual('password').set(function setPassword(value) {
  this._pendingPassword = value
})

userSchema.pre('validate', async function hashPassword() {
  if (this._pendingPassword) {
    this.passwordHash = await bcrypt.hash(this._pendingPassword, 12)
    this._pendingPassword = undefined
  }
})

userSchema.methods.verifyPassword = function verifyPassword(candidate) {
  return bcrypt.compare(candidate, this.passwordHash)
}

module.exports = mongoose.models.User || mongoose.model('User', userSchema)
