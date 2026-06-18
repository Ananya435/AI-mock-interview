const STORAGE_KEY = 'app_user'
import { setToken, getToken, removeToken } from './tokenStorage'

export { setToken, getToken, removeToken }

export const getStoredUser = () => {
  const value = localStorage.getItem(STORAGE_KEY)
  return value ? JSON.parse(value) : null
}

export const setStoredUser = (value) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
}

export const removeStoredUser = () => {
  localStorage.removeItem(STORAGE_KEY)
}

export default { setToken, getToken, removeToken, getStoredUser, setStoredUser, removeStoredUser }
