# Phase 2: API Layer — Context

**Gathered:** 2026-04-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Implement the three API routes and PostGIS query functions that make the backend fully functional. Seed data for the demo. Phase 3 (frontend) can connect directly to these routes once done.

Files owned by Seb: `lib/queries.ts`, `app/api/report/route.ts`, `app/api/heatmap/route.ts`, `app/api/recover/route.ts`, `supabase/seed.sql`

</domain>

<decisions>
## Implementation Decisions

### Recency Weight Formula
- **D-01:** Linear decay over illness duration: `weight = 1 - (age_hours / (illness_duration_days * 24))`. Fresh report = 1.0, report at expiry = ~0. Clamp to [0, 1]. Ties weight to illness duration already in the schema. A gastro report (3d) fades faster than a flu report (7d).

### Symptom-Only Submissions
- **D-02:** When user submits symptoms-only (no illness_type_id), store `illness_type_id = null`. No inference. Heatmap shows density regardless. No rule-based mapping needed.

### Input Validation
- **D-03:** Montreal geo bounds check on `POST /api/report`: reject coordinates outside ~45.4–45.7°N, ~-74.0–-73.4°W with a 400 response. Prevents garbage data outside Montreal. No zod or schema library — a simple bounds check is sufficient.
- **D-04:** Also validate: lat/lng are valid numbers, and at least one of illness_type_id or symptoms[] is present. Return 400 with a plain error message string on failure.

### Seed Data
- **D-05:** ~200 total reports: ~160 active, ~30 recovered, ~10 expired. Time spread across the last 7 days (varied created_at) so recency weights produce visible intensity gradients.
- **D-06:** Geographic clustering: primary hotspots in Plateau-Mont-Royal, Mile End, Rosemont-La-Petite-Patrie. Secondary coverage in Verdun and NDG. Sparse reports in remaining neighborhoods. Creates a "what's going around near me" visual story for the demo.
- **D-07:** Mix of illness types across hotspot neighborhoods — Flu and Cold dominant (realistic for the season), some Gastro, a few COVID and Other.

### Carried Forward from Phase 1
- **D-08:** Recovery code: 6-char alphanumeric plaintext generated in API route, SHA-256 hashed before storage. Plaintext returned in response, never stored or logged. (Phase 1, D-04)
- **D-09:** `recovered_at` update uses service role key (`lib/supabase.ts`) — bypasses RLS. (Phase 1, D-06)
- **D-10:** Location fuzzing ±200m applied in `insertReport()` in `lib/queries.ts` — never inlined in the route.
- **D-11:** No IPs, user agents, device IDs, or any PII logged or stored anywhere in Phase 2 code.

### Claude's Discretion
- Exact fuzzing math (random offset generation in meters, conversion to degrees)
- Specific neighborhood centroid coordinates for seed data
- Error response body shape (plain string vs. `{ error: "..." }` JSON)
- Whether to use `crypto.randomBytes` or `Math.random` for recovery code generation (prefer `crypto.randomBytes` for unpredictability)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Constraints
- `.planning/PROJECT.md` — Zero-PII constraint, stack decisions, file ownership
- `.planning/REQUIREMENTS.md` — REPT-01–06, HEAT-01–02, RECV-01–02 (exact acceptance criteria for this phase)
- `CLAUDE.md` — MCP tooling rules, no PII logging rule

### Phase 1 Context (decisions carried forward)
- `.planning/phases/01-database-foundation/01-CONTEXT.md` — Schema decisions (nullable illness_type, symptoms as text[], recovery code hashing, RLS setup)

### Roadmap Plans
- `.planning/ROADMAP.md` §Phase 2 — Plans 2.1 and 2.2 with exact deliverables and success criteria

### Existing Types
- `types/index.ts` — ReportRequest, RecoverRequest, HeatmapFeature already defined; use as-is
- `lib/queries.ts` — Stub with function signatures already present; implement these

### Git Rules
- `.claude/rules/git-workflow.md` — Branch strategy, commit format, file ownership

</canonical_refs>

<deferred>
## Deferred Ideas

(None raised during discussion)
</deferred>
