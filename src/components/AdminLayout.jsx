/**
 * AdminLayout Component — Admin Page Wrapper
 * ---------------------------------------------
 * Wraps all admin pages with a top bar showing navigation and logout.
 * Only rendered inside <ProtectedRoute>, so user is guaranteed to be logged in.
 *
 * Uses <Outlet> from React Router to render child admin pages.
 */

import { useState } from 'react'
import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import ThemeToggle from './ThemeToggle'

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/products/new', label: '+ Add Product' },
  { to: '/admin/revenue', label: 'Revenue' },
]

export default function AdminLayout() {
  const { signOut, user } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Handle logout: sign out from Supabase, then redirect to login
  const handleLogout = async () => {
    setMobileMenuOpen(false)
    await signOut()
    navigate('/admin/login')
  }

  const navLinkClass = ({ isActive }) =>
    `text-xs font-semibold transition-colors no-underline ${
      isActive ? 'text-accent' : 'text-text-secondary hover:text-accent'
    }`

  return (
    <div className="min-h-screen bg-surface-alt text-text-primary">
      {/* --- Admin Top Bar --- */}
      <header className="bg-surface border-b border-border-light sticky top-0 z-50 transition-colors">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          {/* Left side — branding + nav links */}
          <div className="flex items-center gap-4 min-w-0">
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 no-underline shrink-0"
            >
              <div className="w-7 h-7 rounded-md bg-gradient-to-br from-accent to-[#FF3D00] flex items-center justify-center">
                <span className="text-white font-black text-xs">DH</span>
              </div>
              <span className="font-bold text-text-primary text-sm">
                Admin Panel
              </span>
            </Link>

            {/* Desktop Nav links */}
            <nav className="hidden md:flex items-center gap-4 ml-2">
              {ADMIN_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={navLinkClass}
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/"
                className="text-xs font-semibold text-text-muted hover:text-text-secondary transition-colors no-underline"
              >
                ← View Site
              </Link>
            </nav>
          </div>

          {/* Right side — user email + theme toggle + logout + mobile menu */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden lg:block text-xs text-text-muted truncate max-w-[160px]">
              {user?.email}
            </span>
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex px-3 py-1.5 text-xs font-semibold text-text-secondary bg-surface-alt hover:bg-surface-hover border border-border rounded-lg transition-colors cursor-pointer"
            >
              Logout
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center rounded-lg border border-border bg-surface-alt p-1.5 text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border-light bg-surface px-4 py-3 space-y-2">
            <nav className="flex flex-col gap-1">
              {ADMIN_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-lg text-sm font-semibold no-underline transition-colors ${
                      isActive
                        ? 'bg-accent-light text-accent'
                        : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-semibold text-text-muted hover:bg-surface-hover hover:text-text-primary transition-colors no-underline"
              >
                ← View Site
              </Link>
            </nav>

            <div className="pt-2 border-t border-border-light flex items-center justify-between gap-2">
              <span className="text-xs text-text-muted truncate">{user?.email}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="sm:hidden px-3 py-1.5 text-xs font-semibold text-text-secondary bg-surface-alt hover:bg-surface-hover border border-border rounded-lg transition-colors cursor-pointer shrink-0"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </header>

      {/* --- Admin Page Content --- */}
      <main className="max-w-5xl mx-auto px-4 py-5 sm:py-6">
        <Outlet />
      </main>
    </div>
  )
}
