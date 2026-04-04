"use client";
import { useEffect } from "react";

/**
 * Subscribes to Supabase Realtime INSERT events on the `reports` table.
 * Calls `onInsert` whenever a new report is inserted.
 *
 * @param onInsert - Stable callback (wrap with useCallback in the caller).
 * Subscription is re-established if onInsert reference changes.
 */
export function useRealtimeReports(onInsert: () => void): void {
  useEffect(() => {
    // Lazy import — keeps supabaseBrowser out of the server-side module graph
    // so the build doesn't fail when NEXT_PUBLIC_SUPABASE_URL is unset.
    let cancelled = false;
    let cleanup: (() => void) | null = null;

    import("@/lib/supabase-client").then(({ supabaseBrowser }) => {
      if (cancelled) return;
      const channel = supabaseBrowser
        .channel("reports-inserts")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "reports" },
          () => {
            onInsert();
          }
        )
        .subscribe();
      cleanup = () => { void channel.unsubscribe(); };
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [onInsert]);
}
