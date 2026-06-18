const crypto = require('crypto')
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const User = require('../models/User')
const { success, error } = require('../utils/apiResponse')
const generateToken = require('../utils/generateToken')
const generateOtp = require('../utils/generateOtp')
const sendEmail = require('../utils/sendEmail')

const memoryUsers = []

const isDbConnected = () => mongoose.connection.readyState === 1

const getOtpExpiry = () => {
  const minutes = Number(process.env.OTP_EXPIRES_IN_MINUTES || 10)
  return new Date(Date.now() + minutes * 60 * 1000)
}

const sanitizeUser = (user) => ({
  id: user._id || user.id,
  name: user.name,
  email: user.email,
  isEmailVerified: Boolean(user.isEmailVerified),
})

const findUserByEmail = async (email) => {
  const normalizedEmail = email.toLowerCase().trim()

  if (isDbConnected()) {
    return User.findOne({ email: normalizedEmail }).select('+password +passwordHash +otp')
  }

  return memoryUsers.find((user) => user.email === normalizedEmail)
}

const findUserById = async (id) => {
  if (isDbConnected()) {
    return User.findById(id)
  }

  return memoryUsers.find((user) => user.id === id)
}

const saveUser = async (user) => {
  if (isDbConnected()) {
    return user.save()
  }

  return user
}

const createUser = async ({ name, email, password, otp, otpExpiresAt }) => {
  const normalizedEmail = email.toLowerCase().trim()
  const hashedPassword = await bcrypt.hash(password, 10)
  const hashedOtp = await bcrypt.hash(otp, 10)

  if (isDbConnected()) {
    return User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      isEmailVerified: false,
      otp: hashedOtp,
      otpExpiresAt,
    })
  }

  const user = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    isEmailVerified: false,
    otp: hashedOtp,
    otpExpiresAt,
  }
  memoryUsers.push(user)
  return user
}

const setUserOtp = async (user) => {
  const otp = generateOtp()
  user.otp = await bcrypt.hash(otp, 10)
  user.otpExpiresAt = getOtpExpiry()
  await saveUser(user)
  return otp
}

const clearUserOtp = async (user) => {
  user.otp = null
  user.otpExpiresAt = null
  await saveUser(user)
}

const sendOtpEmail = async ({ user, otp, purpose }) => {
  const subject = purpose === 'login' ? 'Your login OTP' : 'Verify your email'
  const intro = purpose === 'login'
    ? 'Use this OTP to finish logging in.'
    : 'Use this OTP to verify your email and complete registration.'

  return sendEmail({
    to: user.email,
    subject,
    text: `Hi ${user.name},\n\n${intro}\n\nOTP: ${otp}\n\nThis OTP expires in ${process.env.OTP_EXPIRES_IN_MINUTES || 10} minutes.`,
    html: `
      <p>Hi ${user.name},</p>
      <p>${intro}</p>
      <p><strong style="font-size: 24px; letter-spacing: 4px;">${otp}</strong></p>
      <p>This OTP expires in ${process.env.OTP_EXPIRES_IN_MINUTES || 10} minutes.</p>
    `,
  })
}

const verifyUserOtp = async ({ email, otp }) => {
  const user = await findUserByEmail(email)

  if (!user) {
    const notFound = new Error('User not found')
    notFound.status = 404
    throw notFound
  }

  if (!user.otp || !user.otpExpiresAt) {
    const missingOtp = new Error('OTP has not been requested')
    missingOtp.status = 400
    throw missingOtp
  }

  if (new Date(user.otpExpiresAt).getTime() < Date.now()) {
    await clearUserOtp(user)
    const expired = new Error('OTP expired. Please request a new one.')
    expired.status = 400
    throw expired
  }

  const isValidOtp = await bcrypt.compare(String(otp || ''), user.otp)
  if (!isValidOtp) {
    const invalid = new Error('Invalid OTP')
    invalid.status = 400
    throw invalid
  }

  return user
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password) {
      return error(res, 'Name, email, and password are required', 400)
    }

    const existingUser = await findUserByEmail(email)
    if (existingUser?.isEmailVerified) {
      return error(res, 'Email is already registered', 409)
    }

    const otp = generateOtp()
    let user

    if (existingUser) {
      existingUser.name = name.trim()
      existingUser.password = await bcrypt.hash(password, 10)
      existingUser.isEmailVerified = false
      existingUser.otp = await bcrypt.hash(otp, 10)
      existingUser.otpExpiresAt = getOtpExpiry()
      user = await saveUser(existingUser)
    } else {
      user = await createUser({ name, email, password, otp, otpExpiresAt: getOtpExpiry() })
    }

    await sendOtpEmail({ user, otp, purpose: 'register' })

    return success(res, {
      message: 'Registration OTP sent to email',
      user: sanitizeUser(user),
    }, 201)
  } catch (err) {
    next(err)
  }
}

exports.verifyRegisterOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body
    if (!email || !otp) {
      return error(res, 'Email and OTP are required', 400)
    }

    const user = await verifyUserOtp({ email, otp })
    user.isEmailVerified = true
    await clearUserOtp(user)

    return success(res, {
      message: 'Email verified successfully',
      token: generateToken(user._id || user.id),
      user: sanitizeUser(user),
    })
  } catch (err) {
    next(err)
  }
}

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return error(res, 'Email and password are required', 400)
    }

    const existingUser = await findUserByEmail(email)
    if (!existingUser) {
      return error(res, 'Invalid email or password', 401)
    }

    const storedPassword = existingUser.password || existingUser.passwordHash
    const isPasswordValid = existingUser.password
      ? await bcrypt.compare(password, storedPassword)
      : false

    if (!isPasswordValid) {
      return error(res, 'Invalid email or password', 401)
    }

    if (!existingUser.isEmailVerified) {
      return error(res, 'Please verify your email before logging in', 403)
    }

    const otp = await setUserOtp(existingUser)
    await sendOtpEmail({ user: existingUser, otp, purpose: 'login' })

    return success(res, {
      message: 'Login OTP sent to email',
      user: sanitizeUser(existingUser),
    })
  } catch (err) {
    next(err)
  }
}

exports.verifyLoginOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body
    if (!email || !otp) {
      return error(res, 'Email and OTP are required', 400)
    }

    const user = await verifyUserOtp({ email, otp })
    if (!user.isEmailVerified) {
      return error(res, 'Please verify your email before logging in', 403)
    }

    await clearUserOtp(user)

    return success(res, {
      message: 'Login verified successfully',
      token: generateToken(user._id || user.id),
      user: sanitizeUser(user),
    })
  } catch (err) {
    next(err)
  }
}

exports.getProfile = async (req, res, next) => {
  try {
    const user = await findUserById(req.user._id || req.user.id)
    if (!user) {
      return error(res, 'User not found', 404)
    }

    return success(res, {
      user: sanitizeUser(user),
    })
  } catch (err) {
    next(err)
  }
}
