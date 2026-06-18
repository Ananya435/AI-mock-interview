import React, { createContext, useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { setToken, getToken, removeToken, setStoredUser, getStoredUser, removeStoredUser } from '../utils/storage'
import * as authService from '../services/authService'

export const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const token = getToken()
    const storedUser = getStoredUser()
    if (token) setUser(storedUser ? { ...storedUser, token } : { token })
  }, [])

  const completeAuth = useCallback((data) => {
    if (data?.token) {
      setToken(data.token)
      const authUser = data.user ? { ...data.user, token: data.token } : { token: data.token }
      setStoredUser(authUser)
      setUser(authUser)
      navigate('/dashboard')
    }
    return data
  }, [navigate])

  const login = async (credentials) => {
    setLoading(true)
    setError(null)
    try {
      const data = await authService.login(credentials)
      return data
    } catch (err) {
      setError(err?.response?.data?.message || err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const register = async (payload) => {
    setLoading(true)
    setError(null)
    try {
      const data = await authService.register(payload)
      return data
    } catch (err) {
      setError(err?.response?.data?.message || err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const verifyRegisterOtp = async (payload) => {
    setLoading(true)
    setError(null)
    try {
      const data = await authService.verifyRegisterOtp(payload)
      return completeAuth(data)
    } catch (err) {
      setError(err?.message || 'OTP verification failed')
      throw err
    } finally {
      setLoading(false)
    }
  }

  const verifyLoginOtp = async (payload) => {
    setLoading(true)
    setError(null)
    try {
      const data = await authService.verifyLoginOtp(payload)
      return completeAuth(data)
    } catch (err) {
      setError(err?.message || 'OTP verification failed')
      throw err
    } finally {
      setLoading(false)
    }
  }

  const refreshProfile = useCallback(async () => {
    const data = await authService.getProfile()
    if (data?.user) {
      const token = getToken()
      const authUser = { ...data.user, token }
      setStoredUser(authUser)
      setUser(authUser)
    }
    return data
  }, [])

  const logout = useCallback(() => {
    removeToken()
    removeStoredUser()
    setUser(null)
    navigate('/login')
  }, [navigate])

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      register,
      verifyRegisterOtp,
      verifyLoginOtp,
      refreshProfile,
      loading,
      error,
    }}>
      {children}
    </AuthContext.Provider>
  )
}
