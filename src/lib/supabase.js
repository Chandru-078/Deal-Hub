/**
 * Supabase Client
 * ---------------
 * Initializes the Supabase client using environment variables.
 * These are set in your .env file (never committed to git).
 *
 * VITE_SUPABASE_URL     → Your Supabase project URL
 * VITE_SUPABASE_ANON_KEY → Your Supabase anonymous/public key
 */

import { createClient } from '@supabase/supabase-js'
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Create and export the Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

