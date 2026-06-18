import api from './api'

export const uploadResume = async (file) => {
  const formData = new FormData()
  formData.append('resume', file)

  const res = await api.post('/upload/resume', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

  return res.data
}
