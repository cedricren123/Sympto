# Sympto

## What This Is

Sympto is an anonymous crowdsourced illness heatmap for Montreal. Users report what's making them sick in 4 taps (no account needed), and their report appears on a live map showing what illnesses are spreading in their neighborhood. It's a real-time "what's going around" tool for the public.

## Core Value

A Montreal resident opens the app, sees a live heatmap of nearby illness reports, and can submit their own in under 30 seconds — no login, no personal data.

## Requirements

### Validated

(None yet — ship to validate)

### Active

**Report submission:**

- [ ] 4-tap report flow: illness type OR symptom selection → location confirm → submit
- [ ] Dual-path: if user knows their illness, pick from illness list; otherwise pick from symptom list
- [ ] Location fuzzed ±200m server-side before storage (no exact addresses)
- [ ] Short recovery code (6-char) shown after submission so user can mark themselves recovered
- [ ] User can enter recovery code to immediately remove their report from the heatmap

**Heatmap:**

- [ ] Live heatmap of reports, weighted by recency
- [ ] Reports auto-expire based on illness-type average duration (e.g., flu = 7 days, cold = 5 days, gastro = 3 days)
- [ ] Recovered reports immediately hidden from heatmap
- [ ] Realtime updates via Supabase Realtime — all connected clients re-render on new report

**Data + API:**

- [ ] `POST /api/report` — accepts illness/symptoms, fuzzes location, stores in Supabase
- [ ] `GET /api/heatmap` — returns GeoJSON of active (non-expired, non-recovered) reports
- [ ] `POST /api/recover` — accepts recovery code, marks report recovered
- [ ] No IPs, no PII, no device identifiers logged anywhere

**Infrastructure:**

- [ ] Supabase schema with PostGIS for geo queries
- [ ] Seed data: ~200 fake Montreal illness reports for demo
- [ ] Deployed on Vercel

### Out of Scope

- User accounts / authentication — zero-PII constraint; no sessions
- Device IDs / fingerprinting — even anonymous tracking violates the spirit
- Clinic wait time crowdsourcing — out of scope per CLAUDE.md
- Any AI/LLM features — not in product vision
- Care recommendations or medical advice — display data only
- Cities outside Montreal — scoped to one city for the hackathon demo

## Context

- **Hackathon**: CBC Hackathon, demo in 1–2 days. Two devs: Seb (backend/data) and Cedric (frontend/map).
- **Stack is decided**: Next.js + Tailwind + MapLibre GL (frontend), Supabase Postgres + PostGIS + Realtime (database), Vercel (hosting), Stadia Maps (free-tier tiles).
- **Demo goal**: Full flow end-to-end — submit a report and see it appear on the live heatmap in real time.
- **File ownership**: Seb owns `supabase/`, `lib/`, `app/api/`, `types/`. Cedric owns `app/`, `components/`, `public/`. Shared files require coordination.
- **Mobile-first**: Most users will be on phones.
- **Database tooling**: Supabase MCP server is connected and scoped to this project. All database operations — schema creation, migrations, seeding, type generation, SQL queries — must use MCP tools (`mcp__supabase__apply_migration`, `mcp__supabase__execute_sql`, `mcp__supabase__list_tables`, `mcp__supabase__generate_typescript_types`). Do not use `supabase db push` or the Supabase dashboard for schema work.

## Constraints

- **Privacy**: Zero PII — no accounts, no device IDs, no exact locations. Location fuzzed ±200m server-side.
- **Timeline**: 1–2 days to demo-ready. Ruthlessly minimal scope.
- **Tech stack**: Fully committed to Next.js + Supabase + MapLibre GL — no switching.
- **Geo scope**: Montreal only for demo. No need to handle other cities.
- **No medical advice**: App displays data only. Never suggest treatments or diagnoses.

## Key Decisions

| Decision                                    | Rationale                                                                                  | Outcome   |
| ------------------------------------------- | ------------------------------------------------------------------------------------------ | --------- |
| Recovery via short code                     | Zero-PII constraint rules out accounts/device IDs; short code is lightweight and stateless | — Pending |
| Dual-path report flow (illness OR symptoms) | Some users know their illness, others don't — both paths produce useful map data           | — Pending |
| PostGIS for location storage                | Enables radius queries and geo operations; fuzzing applied server-side before storage      | — Pending |
| Illness-type-based expiry                   | More realistic than flat TTL; aligns with actual illness duration                          | — Pending |
| MapLibre GL (not Google Maps / Leaflet)     | Open-source, Mapbox-compatible, works with Stadia free-tier tiles                          | — Pending |

## Git

All Git operations follow .claude/rules/git-workflow.md.
Claude handles 100% of Git — branch, commit, merge, push — automatically.
Never ask the human to run a git command.

---

_Last updated: 2026-04-04 — added Supabase MCP tooling note_
