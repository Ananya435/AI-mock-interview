import api from './api'

export const createSession = async (payload) => {
  const res = await api.post('/sessions', payload)
  return res.data
}

export const getSessions = async () => {
  const res = await api.get('/sessions')
  return res.data
}

export const getSession = async (id) => {
  const res = await api.get(`/sessions/${id}`)
  return res.data
}

export const getSessionQuestions = async (id) => {
  const res = await api.get(`/sessions/${id}/questions`)
  return res.data
}

export const updateSession = async (id, payload) => {
  const res = await api.patch(`/sessions/${id}`, payload)
  return res.data
}
