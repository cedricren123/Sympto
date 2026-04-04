import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

// Server-only Supabase client using the service role key.
// NEVER import this file in browser code or client components.
// Service role bypasses RLS — used only for recovery endpoint (per D-06).
export const supabaseAdmin = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }
)
