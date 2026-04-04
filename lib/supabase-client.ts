'use client'
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

// Browser-side Supabase singleton. Safe to use in client components.
// Used for Realtime subscriptions in the Map component (Phase 3).
// Uses anon key — subject to RLS policies.
export const supabaseBrowser = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
