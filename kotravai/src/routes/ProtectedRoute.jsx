import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { PageLoader } from '../components/common/Loader'

export function ProtectedRoute({ children, requireRole }) {
  const { isAuthenticated, isAdmin, isCustomer, loading } = useAuth()
  const location = useLocation()

  if (loading) return <PageLoader />
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />

  if (requireRole === 'admin' && !isAdmin) {
    return <Navigate to="/unauthorized" replace />
  }
  if (requireRole === 'customer' && !isCustomer) {
    return <Navigate to="/unauthorized" replace />
  }

  return children
}

export function GuestRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth()
  if (loading) return <PageLoader />
  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/user/dashboard'} replace />
  }
  return children
}
