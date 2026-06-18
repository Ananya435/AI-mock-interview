import api from './api'

export const getQuestions = async (params = {}) => {
  const res = await api.get('/questions', { params })
  return res.data
}

export const getDailyChallenge = async () => {
  const res = await api.get('/questions/daily-challenge')
  return res.data
}

export const getQuestion = async (id) => {
  const res = await api.get(`/questions/${id}`)
  return res.data
}

export const saveQuestion = async ({ questionId, isBookmarked }) => {
  const res = await api.post('/questions/save', { questionId, isBookmarked })
  return res.data
}

export const markQuestionPractice = async ({ questionId, needsPractice }) => {
  const res = await api.post('/questions/mark-practice', { questionId, needsPractice })
  return res.data
}

export const completeQuestion = async ({ questionId, isCompleted = true }) => {
  const res = await api.post('/questions/complete', { questionId, isCompleted })
  return res.data
}

export const getSavedQuestions = async (params = {}) => {
  const res = await api.get('/questions/saved', { params })
  return res.data
}

export const getPracticeList = async (params = {}) => {
  const res = await api.get('/questions/practice-list', { params })
  return res.data
}
