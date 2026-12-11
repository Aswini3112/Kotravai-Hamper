import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000, // 60s — Render free tier has cold starts up to 50s
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor – attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('kotravai_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor – unwrap errors, handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only clear session and redirect if not already on auth pages
      const isAuthPage = ['/login', '/register', '/admin/login', '/forgot-password'].some(
        path => window.location.pathname.startsWith(path)
      )
      if (!isAuthPage) {
        localStorage.removeItem('kotravai_token')
        localStorage.removeItem('kotravai_user')
        window.location.href = '/login'
      }
    }
    // Unwrap backend error message if present
    const message = error.response?.data?.message || error.message || 'An error occurred'
    const enhancedError = new Error(message)
    enhancedError.status = error.response?.status
    enhancedError.data = error.response?.data
    return Promise.reject(enhancedError)
  }
)

export default api

// ── Utility to simulate API delay in demo mode ───────────────────────────
export const simulateDelay = (ms = 800) =>
  new Promise((resolve) => setTimeout(resolve, ms))

// Demo mode: true when no API URL is set, or VITE_DEMO_MODE is explicitly "true"
export const IS_DEMO_MODE =
  !import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_DEMO_MODE === 'true'
