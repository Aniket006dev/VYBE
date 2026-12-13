import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.backend_API_URL || 'http://localhost:4000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 12000,
})

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('vybe.accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export function apiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error.response?.data?.error?.message || error.message || fallback
}

export default api
