import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getStoredUser, getStoredToken, authService } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = getStoredUser()
    const storedToken = getStoredToken()
    if (storedUser && storedToken) {
      setUser(storedUser)
      setToken(storedToken)
    }
    setLoading(false)
  }, [])

  const login = useCallback(async (credentials) => {
    const result = await authService.login(credentials)
    setUser(result.user)
    setToken(result.token)
    return result
  }, [])

  const adminLogin = useCallback(async (credentials) => {
    const result = await authService.adminLogin(credentials)
    setUser(result.user)
    setToken(result.token)
    return result
  }, [])

  const register = useCallback(async (formData) => {
    const result = await authService.register(formData)
    setUser(result.user)
    setToken(result.token)
    return result
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
    setToken(null)
  }, [])

  const isAuthenticated = !!user && !!token
  const isAdmin = user?.role === 'admin'
  const isCustomer = user?.role === 'customer'

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      isAuthenticated,
      isAdmin,
      isCustomer,
      login,
      adminLogin,
      register,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
