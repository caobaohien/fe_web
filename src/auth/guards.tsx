import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'

function Splash() {
  return <div className="splash">Loading…</div>
}

/** Waits for session restore, then lets authenticated users (or an in-flight auto-refresh) in. */
export function RequireAuth() {
  const { accessToken, refreshing, bootstrapped } = useAuthStore()
  const location = useLocation()
  if (!bootstrapped) return <Splash />
  return accessToken || refreshing ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />
}

/** Login / register are for anonymous users only. */
export function PublicOnly() {
  const { accessToken, refreshing, bootstrapped } = useAuthStore()
  if (!bootstrapped) return <Splash />
  return accessToken || refreshing ? <Navigate to="/" replace /> : <Outlet />
}
