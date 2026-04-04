# Requirements: Sympto

**Defined:** 2026-04-04
**Core Value:** A Montreal resident opens the app, sees a live heatmap of nearby illness reports, and can submit their own in under 30 seconds — no login, no personal data.

## v1 Requirements

### Schema & Database

- [ ] **SCHM-01**: Supabase Postgres database with PostGIS extension enabled
- [ ] **SCHM-02**: `reports` table stores illness type, symptoms array, PostGIS point (fuzzed location), recovery code hash, created_at, expires_at, recovered_at
- [ ] **SCHM-03**: `illness_types` table stores illness name, average duration in days (used for expiry calculation)
- [ ] **SCHM-04**: Indexes on location (GiST), expires_at, recovered_at for query performance
- [ ] **SCHM-05**: Seed data: ~200 fake Montreal illness reports with realistic distribution across neighborhoods

### Report Submission

- [ ] **REPT-01**: `POST /api/report` accepts illness_type OR symptoms array, plus lat/lng from browser geolocation
- [ ] **REPT-02**: Server-side location fuzzing: random offset ±200m applied before storage
- [ ] **REPT-03**: `expires_at` calculated server-side as `created_at + illness duration` (from `illness_types` table)
- [ ] **REPT-04**: A unique 6-character alphanumeric recovery code generated and stored (hashed) per report
- [ ] **REPT-05**: Recovery code (unhashed) returned in API response — never stored in plaintext
- [ ] **REPT-06**: No IPs, user agents, device IDs, or any PII logged or stored

### Heatmap

- [ ] **HEAT-01**: `GET /api/heatmap` returns GeoJSON FeatureCollection of active reports (not expired, not recovered)
- [ ] **HEAT-02**: Each GeoJSON feature includes a weight property based on recency (newer = heavier weight)
- [ ] **HEAT-03**: MapLibre GL heatmap layer renders points with recency-based intensity
- [ ] **HEAT-04**: Map is scoped to Montreal (default bounds centered on Montreal)
- [ ] **HEAT-05**: Heatmap loads on page mount from `/api/heatmap`

### Realtime

- [ ] **REAL-01**: Supabase Realtime subscription on `reports` table triggers client-side re-fetch of `/api/heatmap`
- [ ] **REAL-02**: New reports appear on all connected clients' heatmaps without page refresh

### Recovery

- [ ] **RECV-01**: `POST /api/recover` accepts recovery code, finds matching report (by hashed code), sets `recovered_at = now()`
- [ ] **RECV-02**: Recovered reports are excluded from `/api/heatmap` response immediately
- [ ] **RECV-03**: Recovery code shown to user after successful report submission (UI)
- [x] **RECV-04**: User can enter their recovery code to remove their report from the map (UI)

### Report Form (UI)

- [ ] **FORM-01**: 4-step mobile-friendly report flow
- [ ] **FORM-02**: Step 1 — ask if user knows their illness (Yes / No)
- [ ] **FORM-03**: If Yes: show illness type selector (Cold, Flu, Gastro, COVID, Other)
- [ ] **FORM-04**: If No: show symptom multi-select (Fever, Cough, Runny nose, Sore throat, Nausea/vomiting, Diarrhea, Fatigue, Headache, Body aches, Shortness of breath)
- [ ] **FORM-05**: Step 3 — location confirmation: show approximate pin on mini-map, user confirms
- [ ] **FORM-06**: Step 4 — submit button; on success show recovery code with copy button
- [ ] **FORM-07**: Form works on mobile (touch targets ≥ 44px, no horizontal scroll)

### Infrastructure

- [ ] **INFR-01**: Next.js app runs locally with `npm run dev`
- [ ] **INFR-02**: Environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `STADIA_MAPS_API_KEY`
- [ ] **INFR-03**: Deployed to Vercel (production URL accessible for demo)
- [ ] **INFR-04**: `supabase/migrations/` contains all schema SQL as committed artifacts (reproducible setup and version control)
- [ ] **INFR-05**: All database operations (schema creation, migrations, seeding, SQL queries) performed via Supabase MCP tools — not `supabase db push`, not the dashboard

## v2 Requirements

### Enhanced Heatmap

- **HEAT-V2-01**: Filter heatmap by illness type
- **HEAT-V2-02**: Time-slider to see historical spread
- **HEAT-V2-03**: Neighborhood-level aggregate labels

### Notifications

- **NOTF-V2-01**: "What's going around near me" summary for a postal code
- **NOTF-V2-02**: Weekly digest email (opt-in)

## Out of Scope

| Feature | Reason |
|---------|--------|
| User accounts / auth | Zero-PII constraint; not needed for core value |
| Device IDs or fingerprinting | Privacy violation, even if anonymous |
| Clinic wait times | Different product; out of scope per CLAUDE.md |
| AI/LLM features | Not in product vision |
| Care recommendations | Display-only; medical advice creates liability |
| Cities outside Montreal | Hackathon demo is Montreal-scoped |
| Push notifications | Requires device registration = PII risk |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| SCHM-01 | Phase 1 | Pending |
| SCHM-02 | Phase 1 | Pending |
| SCHM-03 | Phase 1 | Pending |
| SCHM-04 | Phase 1 | Pending |
| SCHM-05 | Phase 1 | Pending |
| INFR-01 | Phase 1 | Pending |
| INFR-02 | Phase 1 | Pending |
| INFR-04 | Phase 1 | Pending |
| INFR-05 | Phase 1 | Pending |
| REPT-01 | Phase 2 | Pending |
| REPT-02 | Phase 2 | Pending |
| REPT-03 | Phase 2 | Pending |
| REPT-04 | Phase 2 | Pending |
| REPT-05 | Phase 2 | Pending |
| REPT-06 | Phase 2 | Pending |
| HEAT-01 | Phase 2 | Pending |
| HEAT-02 | Phase 2 | Pending |
| RECV-01 | Phase 2 | Pending |
| RECV-02 | Phase 2 | Pending |
| HEAT-03 | Phase 3 | Pending |
| HEAT-04 | Phase 3 | Pending |
| HEAT-05 | Phase 3 | Pending |
| REAL-01 | Phase 3 | Pending |
| REAL-02 | Phase 3 | Pending |
| FORM-01 | Phase 4 | Pending |
| FORM-02 | Phase 4 | Pending |
| FORM-03 | Phase 4 | Pending |
| FORM-04 | Phase 4 | Pending |
| FORM-05 | Phase 4 | Pending |
| FORM-06 | Phase 4 | Pending |
| FORM-07 | Phase 4 | Pending |
| RECV-03 | Phase 4 | Pending |
| RECV-04 | Phase 4 | Complete |
| INFR-03 | Phase 5 | Pending |

**Coverage:**
- v1 requirements: 34 total
- Mapped to phases: 34
- Unmapped: 0 ✓

---
*Requirements defined: 2026-04-04*
*Last updated: 2026-04-04 — added INFR-05 for Supabase MCP tooling*
