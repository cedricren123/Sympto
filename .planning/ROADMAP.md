# Sympto — Roadmap

**Milestone:** v1.0 — Hackathon Demo
**Goal:** Full end-to-end demo: submit illness report → appears live on Montreal heatmap. Zero PII. Works on mobile.
**Timeline:** 1–2 days

---

## Phase Overview

| Phase | Name | Owner | Goal |
|-------|------|-------|------|
| 1 | Database Foundation | Seb | Schema, PostGIS, types, Supabase client |
| 2 | API Layer | Seb | API routes, queries, seed data |
| 3 | Map & Realtime | Cedric | Heatmap renders, realtime updates |
| 4 | 2/2 | Complete   | 2026-04-04 |
| 5 | Integration & Demo | Shared | E2E works, deployed to Vercel, demo-ready |

Phases 1 and 3 can run **in parallel** (Seb on schema/types, Cedric on map rendering against mock data). Phase 2 depends on Phase 1. Phase 4 depends on Phase 3. Phase 5 requires all prior phases complete.

---

## Phase 1 — Database Foundation

**Owner:** Seb (`supabase/`, `lib/`, `types/`)
**Goal:** Working schema, PostGIS setup, TypeScript types, and Supabase clients — the foundation everything else builds on.

**Requirements covered:** SCHM-01–05, INFR-01–02, INFR-04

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
Shared types and Supabase clients used across API routes and components.

**Delivers:**
- `types/index.ts` — Report, IllnessType, HeatmapFeature, ReportRequest, RecoverRequest
- `lib/supabase.ts` — server-side Supabase client (service role)
- `lib/supabase-client.ts` — browser-side Supabase client (anon key, for Realtime)

**Success criteria:**
- TypeScript compiles with no errors
- Both clients connect to Supabase successfully

---

## Phase 2 — API Layer

**Owner:** Seb (`lib/`, `app/api/`)
**Goal:** Working API routes and data queries — backend is fully functional and ready for the frontend to connect.

**Requirements covered:** REPT-01–06, HEAT-01–02, RECV-01–02

### Plans

#### 2.1 — Queries & API Routes [COMPLETE]
PostGIS query functions and the three API routes implementing full server-side logic.

**Delivers:**
- `lib/queries.ts` — getActiveReports(), insertReport(), markRecovered() with all geo logic
- `app/api/report/route.ts` — POST: validate input, call insertReport(), return recovery code (never log IP)
- `app/api/heatmap/route.ts` — GET: call getActiveReports(), return GeoJSON FeatureCollection with recency weight
- `app/api/recover/route.ts` — POST: accept recovery code, call markRecovered(), return success/not-found

**Summary:** .planning/phases/02-api-layer/02-01-SUMMARY.md

**Success criteria:**
- `POST /api/report` with valid body returns `{ recoveryCode: "XXXXXX" }`
- `GET /api/heatmap` returns valid GeoJSON with features
- `POST /api/recover` with valid code returns 200; with invalid code returns 404
- Location fuzzing (±200m) applied in `insertReport()`, not inlined in the route
- No IPs, no PII anywhere in logs or stored data

#### 2.2 — Seed Data [COMPLETE]
~200 fake Montreal illness reports for the demo.

**Delivers:**
- `supabase/seed.sql` — inserts ~200 reports distributed across Montreal neighborhoods (Plateau, Mile End, Rosemont, Verdun, NDG, etc.), varied illness types, created within last 7 days
- `supabase/migrations/002_get_active_reports_function.sql` — Postgres function used by getActiveReports()
- Mix of recovered and active reports (realistic ratio)
- 160 active, 30 recovered, 10 expired in DB

**Summary:** .planning/phases/02-api-layer/02-02-SUMMARY.md

**Success criteria:**
- `GET /api/heatmap` returns ~150+ active features after seed ✓ (160 active)
- Reports are geographically distributed, not clustered at one point ✓ (8 neighborhoods)
- get_active_reports() function returns 160 features with weights 0.40–1.0 ✓

---

## Phase 3 — Map & Realtime

**Owner:** Cedric (`components/`, `app/`, `hooks/`)
**Goal:** MapLibre GL heatmap renders Montreal illness data and updates in real time.

**Requirements covered:** HEAT-03–05, REAL-01–02

*Note: Can develop against mock GeoJSON or seed-loaded Supabase. Phase 2 unblocks full integration testing.*

### Plans

#### 3.1 — MapLibre GL Heatmap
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

#### 3.2 — Realtime Updates
Heatmap refreshes automatically when new reports come in.

**Delivers:**
- Supabase Realtime subscription in `Map.tsx` (or `hooks/useRealtimeReports.ts`)
- On INSERT event in `reports` table: re-fetch `/api/heatmap`, update map source data
- Subscription cleaned up on component unmount

**Success criteria:**
- Opening two browser tabs: submitting a report in tab 1 causes heatmap in tab 2 to update within 3 seconds

---

## Phase 4 — Report Flow

**Owner:** Cedric (`components/`, `app/`)
**Goal:** Users can submit illness reports in 4 taps and mark themselves recovered via recovery code.

**Requirements covered:** FORM-01–07, RECV-03–04

### Plans

#### 4.1 — 4-Tap Report Form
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

#### 4.2 — Recovery UI
Entry point for users to remove their own report.

**Delivers:**
- `components/RecoveryForm.tsx` — input for 6-char code + submit
- Calls `POST /api/recover`; on success: "Your report has been removed" confirmation
- Accessible from main UI (e.g., small "I'm better now" link/button)

**Success criteria:**
- Valid code removes report and heatmap updates
- Invalid code shows friendly error (not a 500)

---

## Phase 5 — Integration & Demo Polish

**Owner:** Shared (coordinate before touching shared files)
**Goal:** Everything works together end-to-end. Deployed to Vercel. Demo-ready.

**Requirements covered:** INFR-03

**Plans:** 2 plans

Plans:
- [ ] 05-01-PLAN.md — Enable Supabase Realtime, load seed data, verify Vercel build, E2E checklist
- [ ] 05-02-PLAN.md — Loading spinner in Map.tsx, .env.example cleanup

### Plans

#### 5.1 — Integration & E2E Verification
Connect frontend to backend, verify full flow works, fix integration issues.

**Delivers:**
- Supabase Realtime enabled on `reports` table via MCP
- Seed data loaded into production database via MCP
- Vercel build verified live with /api/heatmap returning seed data
- Full E2E checklist: submit → realtime update → recover → mobile layout → no console errors

**Success criteria:**
- Full demo flow runs without errors on Vercel production URL
- Two-tab realtime test passes
- No console errors on report submission or heatmap load

#### 5.2 — Demo Polish
Final cleanup for the hackathon presentation.

**Delivers:**
- Loading spinner in `components/Map.tsx` (pink animated circle, wired to `isMapReady` state)
- `.env.example` updated: remove `STADIA_MAPS_API_KEY`, add `NEXT_PUBLIC_USE_MOCK_HEATMAP=false`

**Success criteria:**
- Spinner visible on map load, disappears once heatmap is ready
- .env.example has no STADIA key, has NEXT_PUBLIC_USE_MOCK_HEATMAP=false
- `npm run build` passes

---

## Requirements Coverage

| Phase | Requirements | Count |
|-------|-------------|-------|
| Phase 1 | SCHM-01–05, INFR-01–02, INFR-04 | 8 |
| Phase 2 | REPT-01–06, HEAT-01–02, RECV-01–02 | 12 |
| Phase 3 | HEAT-03–05, REAL-01–02 | 5 |
| Phase 4 | FORM-01–07, RECV-03–04 | 9 |
| Phase 5 | INFR-03 | 1 |
| **Total** | | **35** |

Wait — recounting: SCHM(5) + INFR-01,02,04(3) = 8 | REPT(6) + HEAT-01,02(2) + RECV-01,02(2) = 10 | HEAT-03,04,05(3) + REAL-01,02(2) = 5 | FORM-01–07(7) + RECV-03,04(2) = 9 | INFR-03(1) = 1 → Total: 33 ✓

All 33 v1 requirements are covered. ✓

---

## Parallelization Strategy

```
Day 1 morning:
  ├── Seb:    Phase 1.1 (schema) → 1.2 (types/lib)
  └── Cedric: Phase 3.1 (map)    [against mock GeoJSON]

Day 1 afternoon:
  ├── Seb:    Phase 2.1 (API routes) → 2.2 (seed data)
  └── Cedric: Phase 3.2 (realtime) → 4.1 (report form) → 4.2 (recovery UI)

Day 2:
  └── Both:   Phase 5.1 (integration) → 5.2 (demo polish)
```

---

*Roadmap updated: 2026-04-04 — restructured from 3 to 5 phases*
*Roadmap updated: 2026-04-04 — Phase 5 plans created (05-01, 05-02)*
*Milestone: v1.0 Hackathon Demo*
