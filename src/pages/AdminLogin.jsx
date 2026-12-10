/**
 * AdminLogin.jsx
 *
 * Admin login page for Deal Hub.
 * - Renders a centered card with email + password form.
 * - Uses the `useAuth` hook to authenticate via Supabase.
 * - Redirects already-authenticated users to /admin immediately.
 * - Displays inline error alerts on failed sign-in attempts.
 * - Submit button shows a loading/disabled state while the request is in flight.
 *
 * This page does NOT render inside AdminLayout — it's a standalone page.
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import ThemeToggle from '../components/ThemeToggle';

export default function AdminLogin() {
  const { user, signIn, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (user) {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate]);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { error: signInError } = await signIn(email, password);

      if (signInError) {
        setError(signInError.message || 'Invalid email or password. Please try again.');
      } else {
        navigate('/admin', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Don't show login form while checking auth state
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-alt">
        <div className="w-8 h-8 border-3 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-alt px-4 py-12 relative">
      <div className="fixed top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      {/* Login Card */}
      <div className="admin-card w-full max-w-md p-6 sm:p-8">

        {/* Branding Header */}
        <div className="text-center mb-8">
          {/* Lock icon circle */}
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent-light text-3xl">
            🔒
          </div>

          <h1 className="text-2xl font-bold text-text-primary tracking-tight">
            Admin Login
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Sign in to manage <span className="text-accent font-semibold">Deal Hub</span>
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg bg-red-50 border border-red-200 dark:bg-red-950/40 dark:border-red-800/60 px-4 py-3 text-sm text-badge-red flex items-start gap-2"
          >
            <svg
              className="h-5 w-5 shrink-0 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Field */}
          <div>
            <label htmlFor="login-email" className="block text-sm font-semibold text-text-primary mb-1.5">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              placeholder="admin@dealhub.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="admin-input"
            />
          </div>

          {/* Password Field */}
          <div>
            <label htmlFor="login-password" className="block text-sm font-semibold text-text-primary mb-1.5">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="admin-input"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn-deal w-full py-3 text-base disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Signing In…
              </span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-text-muted">
          © {new Date().getFullYear()} Deal Hub — Admin Panel
        </p>
      </div>
    </div>
  );
}
