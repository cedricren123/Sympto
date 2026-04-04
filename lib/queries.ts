// All PostGIS queries live here — do not inline geo SQL in API routes.
// Implemented in Phase 2 (API Layer).

// getActiveReports()   — fetches active (not expired, not recovered) reports for /api/heatmap
// insertReport()       — inserts a fuzzed report, returns recovery code
// markRecovered()      — sets recovered_at = now() by recovery_code_hash

export {}
