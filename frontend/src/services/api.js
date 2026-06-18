import axios from 'axios'
import { API_BASE } from '../constants/api'
import { getToken } from '../utils/storage'

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token && config.headers) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      return Promise.reject({
        message: `Cannot reach the backend API at ${API_BASE}. Make sure the backend server is running.`,
      })
    }

    return Promise.reject(error.response.data || error)
  }
)

export default api
