# Phase 3: Map & Realtime — Context

**Gathered:** 2026-04-04
**Status:** Ready for planning

<domain>
## Phase Boundary

MapLibre GL heatmap rendering Montreal illness data with Supabase Realtime auto-updates. Cedric owns all files in this phase (`components/`, `app/`, `hooks/`).

**Requirements covered:** HEAT-03–05, REAL-01–02

This phase can run in parallel with Phase 2 (against mock data). Phase 2 unblocks full integration testing only.

</domain>

<decisions>
## Implementation Decisions

### Map Layout & Placement
- **D-01:** Full-screen map — map fills the entire viewport. All UI elements float as overlays on top.
- **D-02:** Primary action = bottom-center FAB (floating action button) for report submission. Large, thumb-reachable on mobile.
- **D-03:** Top-right `···` overflow menu for secondary actions (recovery flow, and future additions). Minimal — must not compete visually with the heatmap. No persistent secondary buttons cluttering the map.

### Heatmap Visual Style
- **D-04:** Cool color palette: blue → purple → pink. Informational rather than alarming.
- **D-05:** Tight radius, high contrast. Blobs form only where reports are dense — shows neighborhood-level concentration. Do not use wide/soft gradients.
- **D-06:** Low-density reports render as faint spots. Honest data representation — no artificial inflation of sparse data.

### Realtime Updates
- **D-07:** On Supabase Realtime INSERT event: re-fetch full `/api/heatmap` and replace the map source data. Do not append points directly to the map source. Simple, consistent with initial load.

### Mock Data During Dev
- **D-08:** A static `public/mock-heatmap.json` with ~20 Montreal GeoJSON points is the dev fallback. Map component reads from mock vs. live endpoint via an environment variable (e.g. `NEXT_PUBLIC_USE_MOCK_HEATMAP=true`). This unblocks Phase 3 from Phase 2 completely.

### Map Controls & Bounds
- **D-09:** Free pan + zoom with soft Montreal bounds. Map initializes centered on Montreal; snaps back if user drags far outside the city. Hard locks are not used — feels too restrictive on mobile.
- **D-10:** "Locate me" button on the map. Re-centers the map on the user's GPS position. Standard map control icon, unobtrusive placement (bottom-right or near zoom controls).
- **Note:** Global multi-city expansion is a deferred post-hackathon idea. The soft-bounds approach already accommodates it without code changes.

### Loading & Error States
- **D-11:** Initial load: map tiles render immediately. Heatmap layer fades in once `/api/heatmap` responds. No blocking spinner — map is interactive from the start.
- **D-12:** On fetch failure: retry once after 3 seconds. If retry also fails, silent fail — map remains fully functional without the heatmap layer. No crash, no scary error message. User can still submit a report.

### Claude's Discretion
- Exact zoom level and lat/lng center coordinates for Montreal initialization — use standard values (e.g. `[-73.5674, 45.5019]`, zoom 11).
- Placement of "locate me" button (bottom-right near zoom controls is standard).
- Tailwind classes and component file structure within `components/`.
- Exact Realtime subscription channel configuration (table name, event filter).
- Animation duration for heatmap fade-in on load.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project & Requirements
- `.planning/REQUIREMENTS.md` — Full requirement list; HEAT-03–05 and REAL-01–02 are the Phase 3 requirements
- `.planning/PROJECT.md` — Stack decisions, constraints, file ownership
- `CLAUDE.md` — File ownership rules, dev commands, architecture overview

### Git Workflow
- `.claude/rules/git-workflow.md` — Claude owns all Git; feature branches; never touch Seb's files

No external ADRs or specs — all decisions captured above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- None yet — project is pre-implementation. Phase 3 builds from scratch.

### Established Patterns
- Next.js App Router (`app/` directory) — pages and layouts follow App Router conventions
- Tailwind CSS — all styling via utility classes
- MapLibre GL — chosen map library, Mapbox-compatible API

### Integration Points
- `lib/supabase-client.ts` (Phase 1, Seb) — browser-side Supabase client for Realtime subscription
- `/api/heatmap` (Phase 2, Seb) — GeoJSON endpoint the map component fetches from
- `public/mock-heatmap.json` — created in Phase 3, used as dev fallback

</code_context>

<specifics>
## Specific Ideas

- The `···` overflow menu should feel like a subtle utility, not a nav bar. Think iOS-style context menu rather than a hamburger nav.
- The user explicitly wants global multi-city capability in the future — the soft-bounds approach and Montreal-centered defaults should be implemented as config values, not hardcoded magic numbers, so they're easy to change later.

</specifics>

<deferred>
## Deferred Ideas

- **Global / multi-city support** — User wants this post-hackathon. Soft bounds + configurable center make v1 ready for this without extra work.
- **Realtime debouncing** — Batching rapid inserts was considered but deferred. If multiple reports come in simultaneously during demo, a simple re-fetch per event is acceptable.
- **Toast notifications for errors** — Considered for heatmap fetch failures. Deferred — silent retry-then-fail is sufficient for v1.

</deferred>

---

*Phase: 03-map-realtime*
*Context gathered: 2026-04-04*
