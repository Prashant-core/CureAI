import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(config => {
  try {
    const u = JSON.parse(localStorage.getItem('cureai_user') || '{}')
    if (u.token) config.headers.Authorization = `Bearer ${u.token}`
  } catch {}
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cureai_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api
