import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request interceptor — attach JWT ──────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('kotravai_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response interceptor — unwrap errors, handle 401 ─────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthPage = ['/login', '/register', '/admin/login', '/forgot-password'].some(
        path => window.location.pathname.startsWith(path)
      )
      if (!isAuthPage) {
        localStorage.removeItem('kotravai_token')
        localStorage.removeItem('kotravai_user')
        window.location.href = '/login'
      }
    }
    const message = error.response?.data?.message || error.message || 'An error occurred'
    const enhancedError = new Error(message)
    enhancedError.status = error.response?.status
    enhancedError.data = error.response?.data
    return Promise.reject(enhancedError)
  }
)

export default api

// ── Simulate delay (demo mode) ────────────────────────────────────────────────
export const simulateDelay = (ms = 800) =>
  new Promise((resolve) => setTimeout(resolve, ms))

// ── Demo mode flag ────────────────────────────────────────────────────────────
export const IS_DEMO_MODE =
  !import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_DEMO_MODE === 'true'

// ── Server status store (used by ServerWakeupBanner) ─────────────────────────
let _serverStatus = 'unknown' // 'unknown' | 'waking' | 'ready' | 'offline'
const _listeners = new Set()

export function getServerStatus() { return _serverStatus }
export function onServerStatusChange(fn) {
  _listeners.add(fn)
  return () => _listeners.delete(fn)
}
function setServerStatus(status) {
  _serverStatus = status
  _listeners.forEach(fn => fn(status))
}

// ── Ping backend on startup — wake up Render free instance ───────────────────
export async function pingServer() {
  if (IS_DEMO_MODE) return
  setServerStatus('waking')
  try {
    await axios.get(`${BASE_URL.replace('/api/v1', '')}/health`, { timeout: 60000 })
    setServerStatus('ready')
  } catch {
    setServerStatus('offline')
  }
}

// ── Auto-retry wrapper for requests that fail due to cold start ───────────────
// Retries once after waking if the first attempt times out
export async function withRetry(fn, retries = 1) {
  try {
    return await fn()
  } catch (err) {
    if (retries > 0 && (err.message?.includes('timeout') || err.message?.includes('Network Error'))) {
      // Wait 3s then retry once
      await new Promise(r => setTimeout(r, 3000))
      return withRetry(fn, retries - 1)
    }
    throw err
  }
}
