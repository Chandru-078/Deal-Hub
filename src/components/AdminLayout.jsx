/**
 * AdminLayout Component — Admin Page Wrapper
 * ---------------------------------------------
 * Wraps all admin pages with a top bar showing navigation and logout.
 * Only rendered inside <ProtectedRoute>, so user is guaranteed to be logged in.
 *
 * Uses <Outlet> from React Router to render child admin pages.
 */

import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function AdminLayout() {
  const { signOut, user } = useAuth()
  const navigate = useNavigate()

  // Handle logout: sign out from Supabase, then redirect to login
  const handleLogout = async () => {
    await signOut()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen bg-surface-alt">
      {/* --- Admin Top Bar --- */}
      <header className="bg-white border-b border-border-light sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Left side — branding + nav links */}
          <div className="flex items-center gap-4">
            <Link to="/admin" className="flex items-center gap-2 no-underline">
              <div className="w-7 h-7 rounded-md bg-gradient-to-br from-accent to-[#FF3D00] flex items-center justify-center">
                <span className="text-white font-black text-xs">DH</span>
              </div>
              <span className="font-bold text-text-primary text-sm">
                Admin Panel
              </span>
            </Link>

            {/* Nav links */}
            <nav className="hidden sm:flex items-center gap-3 ml-2">
              <Link
                to="/admin"
                className="text-xs font-semibold text-text-secondary hover:text-accent transition-colors no-underline"
              >
                Dashboard
              </Link>
              <Link
                to="/admin/products/new"
                className="text-xs font-semibold text-text-secondary hover:text-accent transition-colors no-underline"
              >
                + Add Product
              </Link>
              <Link
                to="/admin/revenue"
                className="text-xs font-semibold text-text-secondary hover:text-accent transition-colors no-underline"
              >
                Revenue
              </Link>
              <Link
                to="/"
                className="text-xs font-semibold text-text-muted hover:text-text-secondary transition-colors no-underline"
              >
                ← View Site
              </Link>
            </nav>
          </div>

          {/* Right side — user email + logout */}
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-xs text-text-muted truncate max-w-[150px]">
              {user?.email}
            </span>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 text-xs font-semibold text-text-secondary bg-surface-alt hover:bg-surface-hover rounded-md transition-colors cursor-pointer border-none"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* --- Admin Page Content --- */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
