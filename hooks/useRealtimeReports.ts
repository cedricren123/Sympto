"use client";
import { useEffect } from "react";

/**
 * Subscribes to Supabase Realtime INSERT events on the `reports` table.
 * Calls `onInsert` whenever a new report is inserted.
 *
 * @param onInsert - Stable callback (wrap with useCallback in the caller).
 * Subscription is re-established if onInsert reference changes.
 *
 * TODO: Wire into Map.tsx once lib/supabase-client.ts is available (Seb's Phase 1).
 * Import: import { supabase } from "@/lib/supabase-client";
 * Then uncomment the subscription below.
 */
export function useRealtimeReports(onInsert: () => void): void {
  useEffect(() => {
    // TODO: Uncomment once lib/supabase-client.ts is available (Seb's Phase 1)
    // const channel = supabase
    //   .channel("reports-inserts")
    //   .on(
    //     "postgres_changes",
    //     { event: "INSERT", schema: "public", table: "reports" },
    //     () => { onInsert(); }
    //   )
    //   .subscribe();
    // return () => { channel.unsubscribe(); };

    // Placeholder until supabase-client.ts is available
    void onInsert;
  }, [onInsert]);
}
