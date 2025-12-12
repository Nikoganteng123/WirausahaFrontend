import axios from 'axios'
import { useAuth } from '../stores/auth'

// Debug: Cek environment variable
console.log('VITE_API_URL:', import.meta.env.VITE_API_URL)
console.log('All env vars:', import.meta.env)

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
})

// Add auth token to requests if available
api.interceptors.request.use(
  (config) => {
    const { token } = useAuth()
    if (token.value) {
      config.headers.Authorization = `Bearer ${token.value}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

export default api
