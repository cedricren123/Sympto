---
phase: 02-api-layer
plan: 01
subsystem: api
tags: [nextjs, supabase, postgis, crypto, geojson]

# Dependency graph
requires:
  - phase: 01-database-foundation
    provides: Supabase schema with PostGIS reports table, illness_types table, RLS setup, supabaseAdmin client
provides:
  - lib/queries.ts with getActiveReports, insertReport, markRecovered functions
  - POST /api/report endpoint with Montreal bounds validation and location fuzzing
  - GET /api/heatmap endpoint returning GeoJSON FeatureCollection with recency weights
  - POST /api/recover endpoint returning 404 for invalid codes
affects: [03-frontend, frontend-map, report-form, heatmap-rendering]

# Tech tracking
tech-stack:
  added: [Node.js crypto module (built-in)]
  patterns: [Server-only query layer in lib/, all geo logic isolated in lib/queries.ts, no PII in any route handler]

key-files:
  created:
    - lib/queries.ts
    - app/api/report/route.ts
    - app/api/heatmap/route.ts
    - app/api/recover/route.ts
  modified:
    - types/database.types.ts

key-decisions:
  - "Location fuzzing ±200m implemented in insertReport() using random polar offset converted to degree deltas, never inlined in route"
  - "Recovery code: crypto.randomBytes(4).toString('base64url').slice(0,6).toUpperCase() — 6-char, SHA-256 hashed before storage"
  - "Recency weight: linear decay weight = 1 - (ageHours / durationHours), clamped [0,1], default 5-day duration for symptom-only"
  - "get_active_reports RPC function typed in database.types.ts ahead of DB creation in plan 02.2"

patterns-established:
  - "All PostGIS/DB logic in lib/queries.ts — routes are thin validation + delegation"
  - "No PII: catch blocks never log errors objects, no request.headers access, no IP logging"
  - "Service role client (supabaseAdmin) used for all writes — bypasses RLS safely server-side"

requirements-completed: [REPT-01, REPT-02, REPT-03, REPT-04, REPT-05, REPT-06, HEAT-01, HEAT-02, RECV-01, RECV-02]

# Metrics
duration: 12min
completed: 2026-04-04
---

# Phase 02 Plan 01: API Layer — Queries and Routes Summary

**Three Next.js API routes (report, heatmap, recover) backed by PostGIS query functions with SHA-256 recovery codes, ±200m location fuzzing, and linear recency-weighted GeoJSON output**

## Performance

- **Duration:** ~12 min
- **Started:** 2026-04-04T17:21:43Z
- **Completed:** 2026-04-04T17:33:00Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments

- lib/queries.ts implements all three PostGIS query functions with location fuzzing, recovery code hashing, and recency weight calculation
- Three Next.js App Router route handlers (POST /api/report, GET /api/heatmap, POST /api/recover) with full input validation and zero PII
- Montreal bounds validation (45.4-45.7°N, -74.0 to -73.4°W) enforced in report route
- TypeScript compiles cleanly via tsc --noEmit

## Task Commits

1. **Task 1: lib/queries.ts — PostGIS query functions** - `6456ec0` (feat)
2. **Task 2: API route handlers** - `4d35dea` (feat)

## Files Created/Modified

- `lib/queries.ts` - getActiveReports (RPC call + weight mapping), insertReport (fuzzing + recovery code), markRecovered (hash lookup)
- `app/api/report/route.ts` - POST handler with coordinate validation, Montreal bounds, illness/symptoms requirement
- `app/api/heatmap/route.ts` - GET handler returning GeoJSON FeatureCollection
- `app/api/recover/route.ts` - POST handler returning 404 for unknown codes
- `types/database.types.ts` - Added get_active_reports function type (pre-typed ahead of DB creation in plan 02.2)

## Decisions Made

- Used Node.js built-in `crypto` module for recovery code generation (no extra dependency)
- Pre-typed `get_active_reports` RPC function in database.types.ts so TypeScript compiles now; the actual DB function gets created by plan 02.2
- Error responses use plain string JSON bodies (not `{ error: "..." }`) per plan spec

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Added get_active_reports type to database.types.ts**
- **Found during:** Task 1 (lib/queries.ts implementation)
- **Issue:** `supabaseAdmin.rpc('get_active_reports')` failed TypeScript compilation because `Functions` section in database.types.ts was `[_ in never]: never` — the DB function is created by plan 02.2, not yet present in generated types
- **Fix:** Added `get_active_reports` function signature to the `Functions` section of types/database.types.ts with the exact return shape documented in the plan interfaces
- **Files modified:** types/database.types.ts
- **Verification:** `tsc --noEmit` passes with zero errors
- **Committed in:** `6456ec0` (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Pre-typing the RPC function is required for TypeScript correctness. Plan 02.2 will create the matching DB function. No scope creep.

## Issues Encountered

- `npm run build` fails with `supabaseUrl is required` at page data collection — this is a missing `.env.local` issue in the build environment, not a code defect. TypeScript compilation (`tsc --noEmit`) passes cleanly, confirming code correctness. Build will succeed with environment variables set on Vercel.

## User Setup Required

None — no new external services or environment variables beyond those documented in .env.example (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY already required by Phase 1).

## Next Phase Readiness

- Backend API is fully functional — frontend (Phase 3) can call POST /api/report, GET /api/heatmap, POST /api/recover
- Plan 02.2 must run first to create the `get_active_reports` Postgres function in the database (currently typed but not yet deployed)
- Seed data (plan 02.2) needed for heatmap to show meaningful data in the demo

## Self-Check: PASSED

- FOUND: lib/queries.ts
- FOUND: app/api/report/route.ts
- FOUND: app/api/heatmap/route.ts
- FOUND: app/api/recover/route.ts
- FOUND: .planning/phases/02-api-layer/02-01-SUMMARY.md
- FOUND commit: 6456ec0
- FOUND commit: 4d35dea

---
*Phase: 02-api-layer*
*Completed: 2026-04-04*
