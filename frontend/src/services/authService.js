import api from './api'

export const login = async (payload) => {
  const res = await api.post('/auth/login', payload)
  return res.data
}

export const verifyLoginOtp = async (payload) => {
  const res = await api.post('/auth/verify-login-otp', payload)
  return res.data
}

export const register = async (payload) => {
  const res = await api.post('/auth/register', payload)
  return res.data
}

export const verifyRegisterOtp = async (payload) => {
  const res = await api.post('/auth/verify-register-otp', payload)
  return res.data
}

export const getProfile = async () => {
  const res = await api.get('/auth/profile')
  return res.data
}

export default { login, verifyLoginOtp, register, verifyRegisterOtp, getProfile }
