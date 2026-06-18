const mongoose = require('mongoose')

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    passwordHash: { type: String, select: false },
    isEmailVerified: { type: Boolean, default: false },
    otp: { type: String, select: false, default: null },
    otpExpiresAt: { type: Date, default: null },
  },
  { timestamps: true }
)

module.exports = mongoose.models.User || mongoose.model('User', UserSchema)
