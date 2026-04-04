# Phase 1: Database Foundation - Context

**Gathered:** 2026-04-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Set up the complete project foundation: initialize the Next.js app, create the Supabase schema with PostGIS, generate TypeScript types, and wire up Supabase clients. Everything Phase 2 (API layer) and Phase 3 (map) depend on.

Files owned by Seb: `supabase/`, `lib/`, `types/`
Shared file touched once: `package.json` (full scaffold, then frozen)

</domain>

<decisions>
## Implementation Decisions

### App Scaffolding
- **D-01:** Full scaffold in Phase 1 — `create-next-app` with Tailwind, plus install Supabase JS and MapLibre GL all at once. `package.json` is touched once here and not again. This unblocks Cedric (Phase 3) immediately.

### Schema: `reports` table
- **D-02:** `illness_type` is nullable — the dual-path form allows symptom-only submissions with no illness type selected. The API layer (Phase 2) can map symptoms to a type or leave it null.
- **D-03:** `symptoms` stored as `text[]` (native Postgres array, not jsonb).
- **D-04:** Recovery code stored as SHA-256 hash using Node's built-in `crypto` module — no extra dependencies. The 6-char plaintext code is never stored.

### RLS Policy
- **D-05:** Anon role: INSERT reports, SELECT active reports. No UPDATE or DELETE for anon.
- **D-06:** Recovery (`recovered_at` update) runs via the service role key (`lib/supabase.ts`), which bypasses RLS. No anon UPDATE policy needed.

### TypeScript Types
- **D-07:** Use `mcp__supabase__generate_typescript_types` after migration runs to get the base database types. Manually add application-layer wrappers on top (`ReportRequest`, `RecoverRequest`, `HeatmapFeature`) in `types/index.ts`.

### Claude's Discretion
- Column names and exact Postgres types (e.g., `uuid` vs `bigint` for PK, `timestamptz` vs `timestamp`) — use Supabase/PostGIS conventions.
- GiST index syntax and PostGIS extension setup details.
- `illness_types` seed values: Cold (5d), Flu (7d), Gastro (3d), COVID (10d), Other (5d) — as specified in roadmap.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Constraints
- `.planning/PROJECT.md` — Core value, zero-PII constraint, stack decisions, file ownership
- `.planning/REQUIREMENTS.md` — SCHM-01–05, INFR-01–02, INFR-04, INFR-05 (exact acceptance criteria for this phase)
- `CLAUDE.md` — MCP tooling rules: all DB operations via MCP tools, never `supabase db push`

### Roadmap Plans
- `.planning/ROADMAP.md` §Phase 1 — Plan 1.1 (schema) and 1.2 (types/clients) with exact deliverables and success criteria

### Git Rules
- `.claude/rules/git-workflow.md` — Branch strategy, commit format, file ownership rules

</canonical_refs>

<deferred>
## Deferred Ideas

(None raised during discussion)
</deferred>
