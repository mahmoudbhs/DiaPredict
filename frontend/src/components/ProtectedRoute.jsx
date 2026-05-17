import { Navigate, Outlet, useLocation } from 'react-router-dom'

export default function ProtectedRoute({ role }) {
  const location = useLocation()
  const raw = localStorage.getItem('currentUser')
  const user = raw ? JSON.parse(raw) : null

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/patient'} replace />
  }

  return <Outlet />
}
