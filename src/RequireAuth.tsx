
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from './store/auth'

export function RequireAuth() {
  const token = useAuthStore((s) => s.token)
  const user = useAuthStore((s) => s.user)
  const location = useLocation()

  if (token && !user) return <main className="main">Загрузка профиля…</main>
  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}