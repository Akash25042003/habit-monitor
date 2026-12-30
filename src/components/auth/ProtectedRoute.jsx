import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <div className="auth-loading">Connecting to your account…</div>
  if (!user) return <Navigate to="/sign-in" replace state={{ from: location }} />
  return <Outlet />
}
