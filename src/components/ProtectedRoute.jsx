/**
 * ProtectedRoute Component
 * --------------------------
 * Guards admin routes: if the user isn't logged in, redirect to /admin/login.
 * Shows a loading spinner while checking auth state.
 *
 * Wrap admin routes with this in the router config.
 */

import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()

  // Still checking if user is logged in — show a spinner
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-alt">
        <div className="w-8 h-8 border-3 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // Not logged in — redirect to admin login
  if (!user) {
    return <Navigate to="/admin/login" replace />
  }

  // Logged in — render the admin page
  return <Outlet />
}
