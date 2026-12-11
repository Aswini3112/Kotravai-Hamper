import api, { simulateDelay, IS_DEMO_MODE, withRetry } from './api'

// ── Mock users (demo mode only) ───────────────────────────────────────────
const MOCK_USERS = [
  {
    id: 'u001',
    name: 'Priya Sharma',
    email: 'priya@technova.com',
    password: 'demo123',
    role: 'customer',
    company: 'TechNova Solutions',
    phone: '+91 98765 43210',
  },
  {
    id: 'admin-001',
    name: 'Admin User',
    email: 'admin@kotravaihamper.com',
    password: 'admin123',
    role: 'admin',
    company: 'Kotravai Hamper',
    phone: '+91 00000 00000',
  },
]

// ── Session helpers ────────────────────────────────────────────────────────
const setSession = (token, user) => {
  localStorage.setItem('kotravai_token', token)
  localStorage.setItem('kotravai_user', JSON.stringify(user))
}

const clearSession = () => {
  localStorage.removeItem('kotravai_token')
  localStorage.removeItem('kotravai_user')
}

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('kotravai_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const getStoredToken = () => localStorage.getItem('kotravai_token')

// ── Normalise backend auth response ───────────────────────────────────────
// Backend returns: { success, data: { user, accessToken, refreshToken } }
// Frontend expects: { user, token }
function normaliseAuthResponse(data) {
  const user = data.user
  // Backend sends accessToken; frontend stores it as kotravai_token
  const token = data.accessToken || data.token
  return { user, token }
}

// ── Service functions ─────────────────────────────────────────────────────
export const authService = {
  async login({ email, password }) {
    if (IS_DEMO_MODE) {
      await simulateDelay(900)
      const user = MOCK_USERS.find(
        (u) => u.email === email && u.password === password
      )
      if (!user) throw new Error('Invalid email or password.')
      const { password: _, ...safeUser } = user
      const token = `mock_token_${user.id}_${Date.now()}`
      setSession(token, safeUser)
      return { user: safeUser, token }
    }
    const { data } = await withRetry(() => api.post('/auth/login', { email, password }))
    const normalised = normaliseAuthResponse(data.data)
    setSession(normalised.token, normalised.user)
    return normalised
  },

  async adminLogin({ email, password }) {
    if (IS_DEMO_MODE) {
      await simulateDelay(900)
      const user = MOCK_USERS.find(
        (u) => u.email === email && u.password === password && u.role === 'admin'
      )
      if (!user) throw new Error('Invalid admin credentials.')
      const { password: _, ...safeUser } = user
      const token = `mock_admin_token_${user.id}_${Date.now()}`
      setSession(token, safeUser)
      return { user: safeUser, token }
    }
    const { data } = await withRetry(() => api.post('/auth/admin/login', { email, password }))
    const normalised = normaliseAuthResponse(data.data)
    setSession(normalised.token, normalised.user)
    return normalised
  },

  async register(formData) {
    if (IS_DEMO_MODE) {
      await simulateDelay(1200)
      const user = {
        id: `u${Date.now()}`,
        name: formData.name,
        email: formData.email,
        role: 'customer',
        company: formData.company,
        phone: formData.phone,
      }
      const token = `mock_token_${user.id}`
      setSession(token, user)
      return { user, token }
    }
    // Strip client-only fields before sending to backend
    const { confirmPassword, ...payload } = formData
    const { data } = await withRetry(() => api.post('/auth/register', payload))
    const normalised = normaliseAuthResponse(data.data)
    setSession(normalised.token, normalised.user)
    return normalised
  },

  async logout() {
    if (!IS_DEMO_MODE) {
      await api.post('/auth/logout').catch(() => {})
    }
    clearSession()
  },

  async forgotPassword(email) {
    if (IS_DEMO_MODE) {
      await simulateDelay(1000)
      return { message: 'If this email exists, a reset link has been sent.' }
    }
    const { data } = await api.post('/auth/forgot-password', { email })
    return data
  },

  async resetPassword({ token, password }) {
    if (IS_DEMO_MODE) {
      await simulateDelay(900)
      return { message: 'Password reset successfully.' }
    }
    const { data } = await api.post('/auth/reset-password', { token, password })
    return data
  },

  async getProfile() {
    if (IS_DEMO_MODE) {
      await simulateDelay(400)
      return getStoredUser()
    }
    const { data } = await api.get('/auth/profile')
    // Update stored user with latest from server
    setSession(getStoredToken(), data.data.user)
    return data.data.user
  },

  async updateProfile(updates) {
    if (IS_DEMO_MODE) {
      await simulateDelay(700)
      const user = { ...getStoredUser(), ...updates }
      setSession(getStoredToken(), user)
      return user
    }
    const { data } = await api.put('/auth/profile', updates)
    setSession(getStoredToken(), data.data.user)
    return data.data.user
  },
}
