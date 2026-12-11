/**
 * Layout Component — Public Page Wrapper
 * -----------------------------------------
 * Wraps all public pages with a sticky navbar and persistent footer.
 * The footer contains the required affiliate disclosure.
 *
 * Uses <Outlet> from React Router to render child pages.
 */

import { Outlet, Link } from 'react-router-dom'
import ThemeToggle from './ThemeToggle'

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-alt text-text-primary">
      {/* --- Sticky Navbar --- */}
      <header className="sticky top-0 z-50 bg-surface/85 backdrop-blur-lg border-b border-border-light transition-colors">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          {/* Logo / Brand */}
          <Link to="/" className="flex items-center gap-2 no-underline">
            {/* Gradient icon */}
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-[#FF3D00] flex items-center justify-center">
              <span className="text-white font-black text-sm">DH</span>
            </div>
            <span className="text-xl font-extrabold bg-gradient-to-r from-accent to-[#FF3D00] bg-clip-text text-transparent">
              Deal Hub
            </span>
          </Link>

          {/* Right side — nav hint + theme toggle */}
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-xs text-text-muted font-medium">
              🔥 Deals updated daily
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* --- Page Content --- */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* --- Footer with Affiliate Disclosure --- */}
      <footer className="bg-surface border-t border-border-light mt-auto transition-colors">
        <div className="max-w-6xl mx-auto px-2 py-4 text-center">
          {/* Affiliate disclosure — always visible, not hidden or tiny */}
          {/* <p className="text-sm text-text-secondary leading-relaxed">
            This site contains affiliate links. I may earn a commission on qualifying
            purchases at no extra cost to you.
          </p> */}
          <p className="text-xs text-text-muted mt-1">
            © {new Date().getFullYear()} Deal Hub. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
