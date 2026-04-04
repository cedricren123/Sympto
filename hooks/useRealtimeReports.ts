"use client";
import { useEffect } from "react";

/**
 * Subscribes to Supabase Realtime INSERT, UPDATE, and DELETE events on the
 * `reports` table. Calls `onChange` whenever any of these events fires so the
 * heatmap re-fetches the latest data and reflects the change immediately.
 *
 * @param onChange - Stable callback (wrap with useCallback in the caller).
 * Subscription is re-established if onChange reference changes.
 */
export function useRealtimeReports(onChange: () => void): void {
  useEffect(() => {
    // Lazy import — keeps supabaseBrowser out of the server-side module graph
    // so the build doesn't fail when NEXT_PUBLIC_SUPABASE_URL is unset.
    let cancelled = false;
    let cleanup: (() => void) | null = null;

    import("@/lib/supabase-client").then(({ supabaseBrowser }) => {
      if (cancelled) return;
      const channel = supabaseBrowser
        .channel("reports-changes")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "reports" },
          () => { onChange(); }
        )
        .on(
          "postgres_changes",
          { event: "DELETE", schema: "public", table: "reports" },
          () => { onChange(); }
        )
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "reports" },
          () => { onChange(); }
        )
        .subscribe();
      cleanup = () => { void channel.unsubscribe(); };
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [onChange]);
}
