/**
 * useAuth Hook — Authentication Context
 * ----------------------------------------
 * Provides auth state (user, loading) and methods (signIn, signOut)
 * to the entire app via React Context.
 *
 * Usage:
 *   Wrap your app with <AuthProvider> in main.jsx
 *   Then call useAuth() in any component to access auth state.
 */

import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// Create context with null default
const AuthContext = createContext(null)

/**
 * AuthProvider — wraps the app and manages auth state.
 * Listens to Supabase auth state changes (login, logout, token refresh).
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)       // The logged-in user object (or null)
  const [loading, setLoading] = useState(true)  // True while checking initial session

  useEffect(() => {
    // Check if there's an existing session on page load
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth state changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
      }
    )

    // Cleanup listener on unmount
    return () => subscription.unsubscribe()
  }, [])

  /**
   * Sign in with email and password.
   * Returns { error } if login fails, or { error: null } on success.
   */
  const signIn = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error }
  }

  /**
   * Sign out the current user.
   */
  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

/**
 * useAuth — custom hook to access auth context.
 * Throws an error if used outside of <AuthProvider>.
 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
