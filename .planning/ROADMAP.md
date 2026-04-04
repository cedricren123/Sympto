# Sympto — Roadmap

**Milestone:** v1.0 — Hackathon Demo
**Goal:** Full end-to-end demo: submit illness report → appears live on Montreal heatmap. Zero PII. Works on mobile.
**Timeline:** 1–2 days

---

## Phase Overview

| Phase | Name | Owner | Goal |
|-------|------|-------|------|
| 1 | Database, API & Data Foundation | Seb | Working backend: schema, API routes, seed data |
| 2 | Map UI & Report Form | Cedric | Working frontend: heatmap renders, form submits |
| 3 | Integration & Demo Polish | Shared | E2E works, deployed to Vercel, demo-ready |

Phases 1 and 2 can run **in parallel** (separate file ownership). Phase 3 requires both to be complete.

---

## Phase 1 — Database, API & Data Foundation

**Owner:** Seb (`supabase/`, `lib/`, `app/api/`, `types/`)
**Goal:** A working backend that stores reports, serves heatmap GeoJSON, and handles recovery — ready for the frontend to connect to.

**Requirements covered:** SCHM-01–05, REPT-01–06, HEAT-01–02, RECV-01–02, INFR-01–02, INFR-04

### Plans

#### 1.1 — Supabase Schema & Migrations
Set up Postgres + PostGIS schema with all tables, indexes, and RLS policies.

**Delivers:**
- `supabase/migrations/001_initial_schema.sql` — reports table, illness_types table, PostGIS extension
- `illness_types` seeded with: Cold (5d), Flu (7d), Gastro (3d), COVID (10d), Other (5d)
- GiST index on location, indexes on expires_at / recovered_at
- RLS: anon can INSERT reports, anon can SELECT active reports; no UPDATE/DELETE directly

**Success criteria:**
- `supabase db push` runs without errors
- Can query active reports with a PostGIS radius query
- Illness types table populated

#### 1.2 — TypeScript Types & Supabase Client
Shared types and Supabase client used across API routes.

**Delivers:**
- `types/index.ts` — Report, IllnessType, HeatmapFeature, ReportRequest, RecoverRequest
- `lib/supabase.ts` — server-side Supabase client (service role)
- `lib/supabase-client.ts` — browser-side Supabase client (anon key, for Realtime)
- `lib/queries.ts` — getActiveReports(), insertReport(), markRecovered() with all geo logic

**Success criteria:**
- TypeScript compiles with no errors
- `getActiveReports()` returns only non-expired, non-recovered reports
- Location fuzzing (±200m) is applied in `insertReport()`, not inlined in the route

#### 1.3 — API Routes
Three API routes implementing the full server-side logic.

**Delivers:**
- `app/api/report/route.ts` — POST: validate input, call insertReport(), return recovery code (never log IP)
- `app/api/heatmap/route.ts` — GET: call getActiveReports(), return GeoJSON FeatureCollection with recency weight
- `app/api/recover/route.ts` — POST: accept recovery code, call markRecovered(), return success/not-found

**Success criteria:**
- `POST /api/report` with valid body returns `{ recoveryCode: "XXXXXX" }`
- `GET /api/heatmap` returns valid GeoJSON with features
- `POST /api/recover` with valid code returns 200; with invalid code returns 404
- No IPs, no PII anywhere in logs or stored data

#### 1.4 — Seed Data
~200 fake Montreal illness reports for the demo.

**Delivers:**
- `supabase/seed.sql` — inserts ~200 reports distributed across Montreal neighborhoods (Plateau, Mile End, Rosemont, Verdun, NDG, etc.), varied illness types, created within last 7 days
- Mix of recovered and active reports (realistic ratio)

**Success criteria:**
- `GET /api/heatmap` returns ~150+ active features after seed
- Reports are geographically distributed, not clustered at one point

---

## Phase 2 — Map UI & Report Form

**Owner:** Cedric (`app/`, `components/`, `public/`)
**Goal:** A working frontend — MapLibre GL heatmap of Montreal illness data, 4-tap report form, realtime updates, recovery code UI.

**Requirements covered:** HEAT-03–05, REAL-01–02, FORM-01–07, RECV-03–04

*Note: Cedric will need Phase 1's API routes running locally. Can develop against mock data or seed-loaded Supabase.*

### Plans

#### 2.1 — MapLibre GL Heatmap
The core map view: Montreal centered, heatmap layer rendering illness report density.

**Delivers:**
- `components/Map.tsx` — MapLibre GL map, centered on Montreal, heatmap layer
- Heatmap source fetches from `/api/heatmap` on mount
- Heatmap layer uses `weight` property for intensity, fades older reports
- Stadia Maps tile layer configured with `STADIA_MAPS_API_KEY`
- Map bounds constrained to Montreal region

**Success criteria:**
- Map renders in browser without errors
- Heatmap layer shows density from seed data
- No CORS or tile errors in console

#### 2.2 — Realtime Updates
Heatmap refreshes automatically when new reports come in.

**Delivers:**
- Supabase Realtime subscription in `Map.tsx` (or a custom hook `hooks/useRealtimeReports.ts`)
- On INSERT event in `reports` table: re-fetch `/api/heatmap`, update map source data
- Subscription cleaned up on component unmount

**Success criteria:**
- Opening two browser tabs: submitting a report in tab 1 causes heatmap in tab 2 to update within 3 seconds

#### 2.3 — 4-Tap Report Form
Mobile-friendly report form with dual-path flow (illness known vs. symptom-based).

**Delivers:**
- `components/ReportForm.tsx` — 4-step stepper: Know your illness? → Illness/Symptoms → Location confirm → Submit
- Step 1: two large tap targets — "I know what I have" / "I have symptoms"
- Step 2a (illness path): grid of illness type cards (Cold, Flu, Gastro, COVID, Other)
- Step 2b (symptom path): multi-select symptom chips (10 options from FORM-04)
- Step 3: shows user's approximate location on a small map; confirm button
- Step 4: Submit — calls `POST /api/report`; on success shows recovery code with copy button
- Recovery code display: prominent, with "Save this to remove your report later" instruction
- Error states: location denied, submission failed

**Success criteria:**
- Full flow completes in ≤ 4 taps from any device
- Recovery code displayed after successful submission
- Works on mobile (iOS Safari + Chrome Android)
- Touch targets ≥ 44px

#### 2.4 — Recovery UI
Entry point for users to remove their own report.

**Delivers:**
- `components/RecoveryForm.tsx` — input for 6-char code + submit
- Calls `POST /api/recover`; on success: "Your report has been removed" confirmation
- Accessible from main UI (e.g., small "I'm better now" link/button)

**Success criteria:**
- Valid code removes report and heatmap updates
- Invalid code shows friendly error (not a 500)

---

## Phase 3 — Integration & Demo Polish

**Owner:** Shared (coordinate before touching shared files)
**Goal:** Everything works together end-to-end. Deployed to Vercel. Demo-ready.

**Requirements covered:** INFR-03

### Plans

#### 3.1 — Integration & E2E Verification
Connect frontend to backend, verify full flow works, fix integration issues.

**Delivers:**
- Environment variables configured in Vercel
- Supabase connection verified in production (not just local)
- Full flow tested: submit → heatmap updates → recover → heatmap removes report
- Realtime verified across two browser tabs on prod URL

**Success criteria:**
- Full demo flow runs without errors on Vercel production URL
- Two-tab realtime test passes
- No console errors on report submission or heatmap load

#### 3.2 — Demo Polish
Final cleanup for the hackathon presentation.

**Delivers:**
- Seed data loaded in production Supabase
- App title / favicon / basic meta tags
- Loading state on map (spinner while heatmap fetches)
- Mobile layout verified on real device or BrowserStack
- `chore: finalize hackathon demo` commit on main

**Success criteria:**
- App loads with heatmap visible in < 3 seconds
- No layout issues on iPhone 13 screen size
- Seed data covers all Montreal neighborhoods visibly
- Pre-demo checklist from git-workflow.md completed

---

## Requirements Coverage

| Phase | Requirements | Count |
|-------|-------------|-------|
| Phase 1 | SCHM-01–05, REPT-01–06, HEAT-01–02, RECV-01–02, INFR-01–02, INFR-04 | 18 |
| Phase 2 | HEAT-03–05, REAL-01–02, FORM-01–07, RECV-03–04 | 13 |
| Phase 3 | INFR-03 | 2 |
| **Total** | | **33** |

All 33 v1 requirements are covered. ✓

---

## Parallelization Strategy

```
Day 1 morning:
  ├── Seb:    Phase 1.1 (schema) → 1.2 (types/lib) → 1.3 (API routes)
  └── Cedric: Phase 2.1 (map) → 2.2 (realtime)  [against seed data / mock]

Day 1 afternoon:
  ├── Seb:    Phase 1.4 (seed data) — unblocks Cedric's full testing
  └── Cedric: Phase 2.3 (report form) → 2.4 (recovery UI)

Day 2:
  └── Both:   Phase 3.1 (integration) → 3.2 (demo polish)
```

---

*Roadmap created: 2026-04-04*
*Milestone: v1.0 Hackathon Demo*
