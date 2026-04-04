---
phase: "03"
plan: "3.1+3.2"
subsystem: "map-realtime"
tags: ["maplibre", "heatmap", "realtime", "montreal", "nextjs"]
dependency_graph:
  requires: []
  provides: ["heatmap-component", "mock-heatmap-data", "realtime-hook-stub"]
  affects: ["app/page.tsx", "components/Map.tsx", "hooks/useRealtimeReports.ts"]
tech_stack:
  added: ["maplibre-gl@5.22.0", "next@16.2.2", "react@19.2.4", "tailwindcss@4"]
  patterns: ["use-client", "useRef-map-pattern", "soft-bounds-snap", "heatmap-fade-in", "retry-on-failure"]
key_files:
  created:
    - public/mock-heatmap.json
    - components/Map.tsx
    - hooks/useRealtimeReports.ts
    - app/page.tsx
    - app/layout.tsx
  modified:
    - package.json
    - package-lock.json
    - tsconfig.json
    - next.config.ts
    - tailwind.config (via postcss.config.mjs)
decisions:
  - "maplibre-gl v5 used (latest); heatmap-opacity-transition is a paint property, not a transition config object"
  - "layout.tsx stripped of Geist fonts and Next.js branding; body gets m-0 p-0 overflow-hidden for full-screen map"
  - "useRealtimeReports stubbed (comments only) until Seb delivers lib/supabase-client.ts"
  - "Plan 3.2 Task 2 (wire hook into Map.tsx) deferred — depends on Seb's Phase 1"
metrics:
  duration: "~25 minutes"
  completed_date: "2026-04-04"
  tasks_completed: 4
  tasks_deferred: 1
  files_created: 7
  files_modified: 5
---

# Phase 3 Plan 3.1+3.2: Map & Realtime Summary

MapLibre GL full-screen heatmap for Montreal with blue-violet-pink color ramp, soft bounds snap-back, locate-me button, overflow menu, report FAB, and a stubbed Supabase Realtime hook ready to wire once Seb delivers `lib/supabase-client.ts`.

**Status:** Complete (Plan 3.2 Task 2 pending Seb's supabase-client.ts)
**Branch:** feature/map-realtime

---

## Delivered

### Step 0 — Next.js Bootstrap

The project was greenfield (only `CLAUDE.md` existed). Scaffolded Next.js 16.2.2 with TypeScript, Tailwind 4, ESLint 9, and App Router. Installed `maplibre-gl@5.22.0`.

Commits:
- `f85bdfe` — chore: bootstrap Next.js app with TypeScript, Tailwind, App Router
- `5f45840` — chore: add package-lock.json with maplibre-gl dependency

### Plan 3.1 — MapLibre GL Heatmap

**Task 1** — `public/mock-heatmap.json`
20 GeoJSON Point features spread across Montreal neighborhoods (Plateau, Mile End, Rosemont, Verdun, NDG, Old Port, Hochelaga, Côte-des-Neiges). Weights include 0.9 (dense), 0.5 (moderate), 0.2 (sparse) — provides visual differentiation in the heatmap. Commit: `786325c`

**Task 2** — `components/Map.tsx`
Full-screen MapLibre GL map component with:
- Stadia Maps dark style (alidade_smooth_dark)
- Montreal center `[-73.5674, 45.5019]` at zoom 11
- Soft bounds snap-back on dragend via SNAP_ENVELOPE check
- Heatmap layer `illness-heat` with blue→violet→fuchsia→pink color ramp
- `loadHeatmap()` with fade-in opacity transition and one retry after 3s
- Locate-me button (bottom-right) using navigator.geolocation
- `···` overflow menu (top-right) with "I'm better now" placeholder
- Report illness FAB (bottom-center, pink-500) — no-op in Phase 3
- Strict Mode guard: `if (map.current || !mapContainer.current) return`
- Cleanup: `map.current?.remove()` on unmount
Commit: `7d25ade`

**Task 3** — `app/page.tsx` + `app/layout.tsx`
Replaced Next.js boilerplate page with `<Map />` only. Updated layout: removed Geist fonts, updated metadata to Sympto branding, added `m-0 p-0 overflow-hidden` to body for full-screen map. Commit: `95d4a7c`

### Plan 3.2 — Realtime Updates (partial)

**Task 1** — `hooks/useRealtimeReports.ts`
Hook stub with full JSDoc, commented-out Supabase subscription code, and TODO noting dependency on `lib/supabase-client.ts`. Uses `void onInsert` as placeholder to avoid unused-variable lint errors. Commit: `248c6a9`

**Task 2 — DEFERRED** — Wiring the hook into `Map.tsx` requires `lib/supabase-client.ts` from Seb (Phase 1). Clear TODO comment in hook file.

---

## Requirements Status

| Requirement | Status | Notes |
|-------------|--------|-------|
| HEAT-03 | Done | Heatmap layer with weight-based intensity, blue-pink color ramp |
| HEAT-04 | Done | Montreal-scoped; soft bounds snap-back on dragend |
| HEAT-05 | Done | Loads on mount from /api/heatmap (or mock-heatmap.json) |
| REAL-01 | Partial | Hook written; subscription commented out pending Seb's client |
| REAL-02 | Partial | Will be testable once Plan 3.2 Task 2 is wired |

---

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Next.js project name restriction**
- **Found during:** Step 0 bootstrap
- **Issue:** `npx create-next-app@latest .` failed because "Sympto" contains capital letters (npm naming restriction in create-next-app 16.x)
- **Fix:** Created scaffold in `sympto-tmp` directory, then copied all generated files to `/Sympto`, renaming `package.json` name to `"sympto"` (lowercase, valid npm name)
- **Files modified:** package.json (name field)
- **Commit:** f85bdfe

**2. [Rule 2 - Critical functionality] layout.tsx body padding**
- **Found during:** Task 3 (Plan 3.1)
- **Issue:** Generated layout had `min-h-full flex flex-col` on body — this creates flexbox flow that competes with Map's `h-screen` full-screen layout
- **Fix:** Replaced body className with `m-0 p-0 overflow-hidden h-full`; removed Geist font imports (not needed for this app)
- **Files modified:** app/layout.tsx
- **Commit:** 95d4a7c

---

## Known Stubs

| File | Stub | Reason |
|------|------|--------|
| `hooks/useRealtimeReports.ts` | Subscription code commented out | Requires `lib/supabase-client.ts` from Seb (Phase 1) |
| `components/Map.tsx` (FAB) | onClick no-op | Report form wired in Phase 4 |
| `components/Map.tsx` (menu item) | "I'm better now" no-op | Recovery flow wired in Phase 4 |

The hook stub does NOT block the plan goal (heatmap renders correctly with mock data). Stubs are intentional and flagged for future phases.

---

## Next Steps

1. Seb delivers `lib/supabase-client.ts` (Phase 1)
2. Wire `useRealtimeReports` into `Map.tsx` (Plan 3.2 Task 2)
3. Seb enables Realtime on `reports` table in Supabase dashboard
4. Run `/gsd:verify-work`
5. After verify passes: merge `feature/map-realtime` to main

---

## Self-Check: PASSED

Files verified:
- `public/mock-heatmap.json` — exists, 20 features with weight properties
- `components/Map.tsx` — exists, 224 lines
- `hooks/useRealtimeReports.ts` — exists, 31 lines
- `app/page.tsx` — exists, renders `<Map />`
- `app/layout.tsx` — exists, full-screen body classes

Commits verified (via git log):
- `f85bdfe` — bootstrap
- `5f45840` — package-lock
- `786325c` — mock-heatmap.json
- `7d25ade` — Map.tsx
- `95d4a7c` — page.tsx + layout.tsx
- `248c6a9` — useRealtimeReports.ts

Build: `npm run build` passed with 0 TypeScript errors and 0 SSR errors.
