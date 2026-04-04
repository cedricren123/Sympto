# Phase 4: Report Flow — Context

**Gathered:** 2026-04-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Users submit illness reports in 4 taps via a bottom-drawer form, and can mark themselves recovered by entering a 6-char code inline in the overflow menu. Cedric owns all files (`components/`, `app/`).

**Requirements covered:** FORM-01–07, RECV-03–04

</domain>

<decisions>
## Implementation Decisions

### Form Presentation
- **D-01:** Bottom drawer (sheet) — slides up from the FAB tap, covers ~75% of the screen. Map remains partially visible behind it. The drawer is the container for both the 4-step report flow and the post-submit success state.
- **D-02:** The existing pink "Report illness" FAB in `Map.tsx` (line 247) is the trigger. Wire it to open the drawer.

### Step 3 — Location Confirmation
- **D-03:** Mini Leaflet map embedded inside the location step. Draggable pin so the user can adjust their reported location.
- **D-04:** Text search powered by Nominatim (OpenStreetMap geocoding API — free, no API key required). Search input at the top of the mini-map; selecting a result re-centers the pin.
- **D-05:** Geolocation auto-triggers on step entry — GPS fires as soon as the user reaches Step 3, pin drops on their detected location. They can then drag the pin or use search to adjust before confirming.
- **D-06:** If geolocation is denied: map centers on Montreal with no pin. User must drag the pin or search to place their location manually. Do not block the step — just remove the auto-drop.

### Post-Submit Success State
- **D-07:** On successful submission, the form steps are replaced in-place (drawer stays open) with a success screen: prominent recovery code display, copy-to-clipboard button, "Save this to remove your report later" instruction, and an X close button.
- **D-08:** Manual close only — user taps X to dismiss. No auto-dismiss. Code stays visible until explicitly closed.

### Recovery Flow Entry Point
- **D-09:** Recovery is triggered from the `···` overflow menu (already exists at `Map.tsx` line 206–224). Tapping "I'm better now" expands the menu inline to show a compact code input + submit button. No separate sheet or overlay — the whole flow lives inside the dropdown.
- **D-10:** On success: menu shows "Your report has been removed" confirmation inline, then closes. On invalid code: show a friendly inline error (not a modal or toast).

### Claude's Discretion
- Exact drawer animation duration and easing.
- Tailwind classes and visual polish within the components.
- Step progress indicator style (dots, counter, or progress bar) — pick whatever fits the 4-step flow cleanly.
- Nominatim request debounce timing (300–500ms is standard).
- How "copy to clipboard" button signals success (icon swap, brief "Copied!" text).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project & Architecture
- `.planning/REQUIREMENTS.md` — FORM-01–07 and RECV-03–04 are the Phase 4 requirements
- `.planning/PROJECT.md` — Stack, constraints, file ownership
- `CLAUDE.md` — File ownership rules (Cedric owns `components/`, `app/`), dev commands
- `.claude/rules/git-workflow.md` — Claude owns all Git; feature branches

### Prior Phase Decisions
- `.planning/phases/03-map-realtime/03-CONTEXT.md` — D-01 (full-screen map + overlays), D-02 (FAB placement), D-03 (`···` menu intent)

### Existing Implementation
- `components/Map.tsx` — FAB at line 247, `···` menu at lines 206–224, `menuOpen` state at line 32. Phase 4 wires into these.

No external ADRs or specs — all decisions captured above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `components/Map.tsx` — FAB and `···` menu already exist as unstyled placeholders. Phase 4 wires them up rather than adding new trigger elements.
- Leaflet is already installed and initialized in `Map.tsx` — the mini-map in Step 3 can use the same `import("leaflet")` dynamic import pattern.
- `hooks/useRealtimeReports.ts` — exists (stubbed). Not directly relevant to Phase 4 but confirms hook pattern is established.

### Established Patterns
- Dynamic imports for Leaflet (`await import("leaflet")`) — use same pattern in ReportForm for the location mini-map.
- Tailwind utility classes only — no CSS modules or styled-components.
- `"use client"` directive required for any component using browser APIs (geolocation, clipboard, Leaflet).
- Next.js App Router — new pages go in `app/`, components in `components/`.

### Integration Points
- `POST /api/report` (Phase 2) — ReportForm submits here; returns `{ recoveryCode: string }`.
- `POST /api/recover` (Phase 2) — RecoveryForm submits here; returns 200 or 404.
- `Map.tsx` `menuOpen` state — Phase 4 may need to extend this or add a separate `drawerOpen` state for the report form.
- `lib/supabase-client.ts` (Phase 1) — not needed directly by Phase 4 (realtime is in Map.tsx).

</code_context>

<specifics>
## Specific Ideas

- The `···` menu recovery flow should feel like a compact utility — a small text input and a submit button that appear below "I'm better now" when tapped. Think iOS-style inline expansion, not a separate screen.
- Step 3 location mini-map + Nominatim search is the most complex part of the form. The draggable pin and search input are both required — not optional.
- The bottom drawer is the single container pattern for the entire report flow. RecoveryForm deliberately does NOT use the drawer — it's inline in the menu. This keeps the two flows visually distinct.

</specifics>

<deferred>
## Deferred Ideas

- None raised during discussion — scope stayed within Phase 4 boundaries.

</deferred>

---

*Phase: 04-report-flow*
*Context gathered: 2026-04-04*
