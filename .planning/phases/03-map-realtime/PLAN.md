# Phase 3 — Map & Realtime: Execution Plan

**Phase:** 03-map-realtime
**Owner:** Cedric (`components/`, `app/`, `hooks/`, `public/`)
**Requirements:** HEAT-03, HEAT-04, HEAT-05, REAL-01, REAL-02
**Wave structure:** Plan 3.1 first; Plan 3.2 depends on Plan 3.1

---

## Coordination Points (Before Starting)

These require Seb before Cedric can proceed unilaterally:

1. **`package.json`** — Shared file. Verify `maplibre-gl` is listed as a dependency. If not, coordinate with Seb and add it (`npm install maplibre-gl`). Do not run `npm install` alone against the shared lockfile without communicating.
2. **`.env.example`** — Shared file. `NEXT_PUBLIC_STADIA_MAPS_API_KEY` must be added alongside the existing `STADIA_MAPS_API_KEY`. Coordinate with Seb before touching. The value is the same key — just a `NEXT_PUBLIC_` alias so Next.js exposes it to the browser bundle.
3. **`lib/supabase-client.ts`** — Seb's file. Plan 3.2 imports the named export `supabase` from this module. Confirm the export name with Seb before Plan 3.2 is executed. Expected: `export const supabase = createBrowserClient(...)`.
4. **Supabase Realtime** — Seb must enable Realtime on the `reports` table in the Supabase dashboard (Database → Replication → toggle `reports`). Without this, the INSERT subscription in Plan 3.2 will silently receive no events.

---

## Plan 3.1 — MapLibre GL Heatmap

### Goal

Build the full-screen MapLibre GL map component centered on Montreal with a recency-weighted heatmap layer, overlay UI chrome, and a mock-data fallback for development.

### Requirements

- HEAT-03 — MapLibre GL heatmap layer renders points with recency-based intensity
- HEAT-04 — Map is scoped to Montreal (default bounds centered on Montreal)
- HEAT-05 — Heatmap loads on page mount from `/api/heatmap`

### Files to create/modify

- `components/Map.tsx` (create)
- `app/page.tsx` (create or modify — renders `<Map />` full-screen)
- `public/mock-heatmap.json` (create — ~20 Montreal GeoJSON points)

### Pre-flight check

Before writing any code, confirm `maplibre-gl` is in `package.json`. If missing, coordinate with Seb to add it (shared file rule). Then run `npm install` to ensure local node_modules are current.

### Tasks

#### Task 1 — Create `public/mock-heatmap.json`

Create a static GeoJSON `FeatureCollection` with approximately 20 `Point` features spread across Montreal neighborhoods (Plateau, Mile End, Rosemont, Verdun, NDG, Old Port, Hochelaga, Côte-des-Neiges). Each feature must include a `weight` property (float 0.0–1.0) simulating recency — a mix of values is required (e.g., several at 0.9, several at 0.5, a few at 0.2) so the heatmap visually differentiates dense vs. sparse areas. Coordinates must be real Montreal lat/lng values (longitude ≈ -73.5 to -73.7, latitude ≈ 45.45 to 45.58).

Example feature shape:
```json
{
  "type": "Feature",
  "geometry": { "type": "Point", "coordinates": [-73.5789, 45.5234] },
  "properties": { "weight": 0.85 }
}
```

This file is served statically by Next.js from the `public/` directory at `/mock-heatmap.json`. It is only used when `NEXT_PUBLIC_USE_MOCK_HEATMAP=true` in `.env.local`.

Verification: `curl http://localhost:3000/mock-heatmap.json` returns valid GeoJSON with `type: "FeatureCollection"` and at least 20 features each having a numeric `weight` property.

#### Task 2 — Create `components/Map.tsx`

Create the full-screen map component. It is entirely client-side — the file must begin with `"use client"`.

**Imports required:**
```typescript
"use client";
import { useEffect, useRef } from "react";
import maplibregl, { GeoJSONSource, LngLatBoundsLike } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
```

**Named constants (top of file — not inline magic numbers, per D-09 and CONTEXT.md specifics for future multi-city support):**
```typescript
const MONTREAL_CENTER: [number, number] = [-73.5674, 45.5019];
const MONTREAL_ZOOM = 11;
const MONTREAL_BOUNDS: LngLatBoundsLike = [[-74.1, 45.35], [-73.3, 45.75]];
const SNAP_ENVELOPE: LngLatBoundsLike = [[-75.5, 44.5], [-71.5, 46.5]];
const HEATMAP_URL =
  process.env.NEXT_PUBLIC_USE_MOCK_HEATMAP === "true"
    ? "/mock-heatmap.json"
    : "/api/heatmap";
```

**Map initialization (inside `useEffect`):**

Use `useRef<maplibregl.Map | null>(null)` for the map instance and `useRef<HTMLDivElement>(null)` for the container. Guard against React Strict Mode double-mount: `if (map.current || !mapContainer.current) return`.

Construct `new maplibregl.Map` with:
- `container`: the ref div
- `style`: `https://tiles.stadiamaps.com/styles/alidade_smooth_dark.json?api_key=${process.env.NEXT_PUBLIC_STADIA_MAPS_API_KEY}`
- `center`: `MONTREAL_CENTER`
- `zoom`: `MONTREAL_ZOOM`

Do not set `maxBounds` on the constructor (per D-09).

**Soft bounds snap-back (per D-09):** After `map.current` is initialized, register a `dragend` listener. On each `dragend`, check if `map.getCenter()` is outside `SNAP_ENVELOPE` using `LngLatBounds.convert(SNAP_ENVELOPE).contains(center)`. If outside, call `map.fitBounds(MONTREAL_BOUNDS, { animate: true, duration: 800 })`.

**Heatmap source and layer (inside `map.on("load", ...)`):**

Add GeoJSON source named `"illness-reports"` with empty initial data:
```typescript
map.current!.addSource("illness-reports", {
  type: "geojson",
  data: { type: "FeatureCollection", features: [] },
});
```

Add heatmap layer with id `"illness-heat"` using the following paint properties (per D-04, D-05, D-06):
- `heatmap-weight`: interpolate linear on `["get", "weight"]`, stops `0 → 0`, `1 → 1`
- `heatmap-intensity`: interpolate linear on zoom, stops `8 → 1`, `14 → 4`
- `heatmap-color`: interpolate linear on heatmap-density, stops:
  - `0 → rgba(0,0,0,0)`
  - `0.15 → rgb(37,99,235)` (blue-600)
  - `0.4 → rgb(124,58,237)` (violet-600)
  - `0.7 → rgb(192,38,211)` (fuchsia-700)
  - `1 → rgb(236,72,153)` (pink-500)
- `heatmap-radius`: interpolate linear on zoom, stops `8 → 12`, `12 → 20`, `14 → 30`
- `heatmap-opacity`: `0` (starts invisible; fade-in happens after data loads per D-11)

**`loadHeatmap` function (per D-11, D-12):**

Define `async function loadHeatmap(attempt = 1)` within the `useEffect` scope (so it has access to `map.current`). It:
1. Fetches `HEATMAP_URL`
2. On success: calls `(map.current!.getSource("illness-reports") as GeoJSONSource).setData(data)`
3. Then sets the opacity transition: `map.current!.setPaintProperty("illness-heat", "heatmap-opacity-transition", { duration: 600, delay: 0 })` followed by `setPaintProperty("illness-heat", "heatmap-opacity", 1)`
4. On failure: if `attempt === 1`, calls `setTimeout(() => loadHeatmap(2), 3000)`. If `attempt === 2`, silently fails (no throw, no toast per deferred list).

Call `loadHeatmap()` at the end of the `map.on("load", ...)` handler.

**Overlay UI (JSX, floating over the map via absolute positioning, per D-01, D-02, D-03):**

The outer wrapper div: `className="relative w-full h-screen"`. The map container div: `className="absolute inset-0"` with `ref={mapContainer}`.

Three overlay elements positioned with Tailwind absolute positioning:

1. **"Locate me" button** (per D-10) — bottom-right, above MapLibre zoom controls. Suggested: `className="absolute bottom-24 right-4 z-10 bg-white/90 rounded-full p-3 shadow-lg"`. On click: calls `navigator.geolocation.getCurrentPosition` and calls `map.current?.flyTo({ center: [coords.longitude, coords.latitude], zoom: 14 })` on success. No error alert on permission denial — silently ignore. Use a standard location-pin SVG icon (inline SVG is fine; no icon library needed).

2. **`···` overflow menu** (per D-03) — top-right. Two states: closed (shows `···` button) and open (shows a small dropdown card). Use local `useState<boolean>(false)` for open/close. Closed state: `className="absolute top-4 right-4 z-10 bg-white/90 rounded-full px-3 py-2 shadow text-gray-700 text-sm font-medium"`. Open state: renders a card below the button with one menu item placeholder: "I'm better now" (no-op in Phase 3; wired to recovery form in Phase 4). Style the card as `bg-white rounded-xl shadow-xl p-2 min-w-[160px]`. Menu items use `text-sm text-gray-800 px-3 py-2 hover:bg-gray-100 rounded-lg cursor-pointer`. The menu must not visually compete with the heatmap (white background, not full-screen overlay).

3. **Bottom-center FAB** (per D-02) — placeholder for Phase 4 report form. `className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 bg-pink-500 hover:bg-pink-600 text-white rounded-full px-8 py-4 shadow-xl text-base font-semibold"`. Label: "Report illness". `onClick` is a no-op in Phase 3 (add a `TODO: wire to ReportForm in Phase 4` comment).

**Cleanup:** The `useEffect` return function calls `map.current?.remove()` then sets `map.current = null`.

Verification: `npm run dev` → `http://localhost:3000` renders a full-screen dark map centered on Montreal. With `NEXT_PUBLIC_USE_MOCK_HEATMAP=true` in `.env.local`, a blue-purple-pink heatmap blob appears over Montreal neighborhoods within 1 second of page load. No errors in browser console. The three UI elements (locate button, `···` menu, FAB) are visible as overlays.

#### Task 3 — Create/update `app/page.tsx`

The root page should render `<Map />` as the sole full-screen element. If `app/page.tsx` already exists with boilerplate (e.g., Next.js default content), replace it entirely. The file is a server component (no `"use client"` directive needed — `Map.tsx` handles that itself).

```typescript
import Map from "@/components/Map";

export default function Home() {
  return <Map />;
}
```

If `app/layout.tsx` exists and sets `body` padding or margin that would prevent full-screen, add `className="m-0 p-0 overflow-hidden"` to the `body` tag in `layout.tsx`. Do not change `app/globals.css` unless `maplibre-gl/dist/maplibre-gl.css` was not imported in `Map.tsx` — in that case, add `@import 'maplibre-gl/dist/maplibre-gl.css';` at the top of `globals.css` instead.

Verification: `http://localhost:3000` shows nothing except the map (no Next.js placeholder text, no visible scrollbar). `npm run build` completes without TypeScript errors or "window is not defined" SSR errors.

### Success criteria

- Map renders in browser at `http://localhost:3000` without console errors
- With `NEXT_PUBLIC_USE_MOCK_HEATMAP=true`: heatmap blobs appear in blue-purple-pink over Montreal neighborhoods, fading in after load
- Dragging the map far outside Montreal causes it to snap back with animation
- "Locate me" button re-centers map on device location when tapped (or silently does nothing on permission denial)
- `···` menu opens and closes without covering the map
- FAB is visible at bottom-center; tapping it does nothing in Phase 3
- `npm run build` passes with no TypeScript or SSR errors

### Dependencies

- `maplibre-gl` must be in `package.json` (coordinate with Seb before starting)
- `NEXT_PUBLIC_STADIA_MAPS_API_KEY` must be in `.env.local` (coordinate with Seb to add to `.env.example` first)
- `NEXT_PUBLIC_USE_MOCK_HEATMAP=true` in `.env.local` to develop without Phase 2 API complete
- No dependency on Phase 2 (`/api/heatmap`) — mock data unblocks development entirely (per D-08)

---

## Plan 3.2 — Realtime Updates

### Goal

Wire a Supabase Realtime subscription so that any INSERT into the `reports` table triggers a full re-fetch of `/api/heatmap` and replaces the map source data on every connected client without a page refresh.

### Requirements

- REAL-01 — Supabase Realtime subscription on `reports` table triggers client-side re-fetch of `/api/heatmap`
- REAL-02 — New reports appear on all connected clients' heatmaps without page refresh

### Files to create/modify

- `hooks/useRealtimeReports.ts` (create)
- `components/Map.tsx` (modify — add hook call and refresh callback)

### Pre-flight check

Confirm with Seb:
1. `lib/supabase-client.ts` exists and exports a named `supabase` constant (the browser-side Supabase client using the anon key).
2. Supabase Realtime is enabled for the `reports` table in the Supabase dashboard.

If `supabase-client.ts` export name differs, adjust the import in `hooks/useRealtimeReports.ts` accordingly.

### Tasks

#### Task 1 — Create `hooks/useRealtimeReports.ts`

Create the `hooks/` directory if it does not exist. Create `useRealtimeReports.ts` as a custom React hook.

**Signature:**
```typescript
export function useRealtimeReports(onInsert: () => void): void
```

The hook accepts a single callback (`onInsert`) called on every INSERT event on the `reports` table. The hook owns the channel lifecycle: subscribe on mount, unsubscribe on unmount.

**Implementation:**

```typescript
"use client";
import { useEffect } from "react";
import { supabase } from "@/lib/supabase-client";

export function useRealtimeReports(onInsert: () => void): void {
  useEffect(() => {
    const channel = supabase
      .channel("reports-inserts")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "reports" },
        () => {
          onInsert();
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [onInsert]);
}
```

The `onInsert` callback is included in the `useEffect` dependency array. The caller (Map.tsx) must pass a stable callback reference (via `useCallback`) to avoid re-subscribing on every render. This constraint is documented in the hook's JSDoc comment.

Add a JSDoc block above the export:
```typescript
/**
 * Subscribes to Supabase Realtime INSERT events on the `reports` table.
 * Calls `onInsert` whenever a new report is inserted.
 *
 * @param onInsert - Stable callback (wrap with useCallback in the caller).
 * Subscription is re-established if onInsert reference changes.
 */
```

Verification: TypeScript compiles (`npm run type-check` or `tsc --noEmit`). No import errors. Hook exports a single named function.

#### Task 2 — Wire `useRealtimeReports` into `components/Map.tsx`

Modify `Map.tsx` to import and call the hook, passing a stable `refreshHeatmap` callback that re-fetches and replaces the heatmap source data.

**Changes to `Map.tsx`:**

1. Add import at top:
   ```typescript
   import { useCallback } from "react";
   import { useRealtimeReports } from "@/hooks/useRealtimeReports";
   ```

2. Extract the heatmap fetch-and-update logic into a `useCallback` so the hook receives a stable reference. Define this inside the component body (outside `useEffect`), using `map` ref:
   ```typescript
   const refreshHeatmap = useCallback(async () => {
     try {
       const res = await fetch(HEATMAP_URL);
       if (!res.ok) throw new Error(`HTTP ${res.status}`);
       const data = await res.json();
       const source = map.current?.getSource("illness-reports") as GeoJSONSource | undefined;
       if (!source) return;
       source.setData(data);
     } catch {
       // Silent fail for realtime refresh — heatmap stays with last known data
     }
   }, []); // eslint-disable-line react-hooks/exhaustive-deps — map.current is a ref, not reactive
   ```

   Note: The initial load inside `useEffect` (Plan 3.1, Task 2) retries on failure. The realtime refresh does not retry — a single silent fail is acceptable since the next INSERT event will trigger another attempt naturally.

3. Call the hook at the component top level (alongside other hooks, before the `useEffect`):
   ```typescript
   useRealtimeReports(refreshHeatmap);
   ```

4. The existing `loadHeatmap` function inside `useEffect` handles initial load with retry logic (unchanged from Plan 3.1). `refreshHeatmap` is a separate, simpler version for realtime updates — no retry needed.

No other changes to `Map.tsx`. The overlay UI, soft bounds, and map initialization are unchanged.

Verification:
1. `npm run build` passes with no TypeScript errors.
2. Open `http://localhost:3000` in two browser tabs (Tab A and Tab B). Both show the heatmap.
3. With Phase 2 API complete: submit a report via `POST /api/report`. Tab B's heatmap updates within 3 seconds without a page refresh.
4. With mock data only (Phase 2 not yet done): verify the subscription is established by checking the browser network tab for a Supabase WebSocket connection to `wss://[project-ref].supabase.co/realtime/v1/websocket`. The connection should be open and the channel `reports-inserts` should be listed.
5. Close Tab B. Verify no errors in Tab B's console about "cannot unsubscribe" or leaked listeners.

### Success criteria

- Two browser tabs: submitting a report in Tab A causes heatmap in Tab B to update within 3 seconds (full integration test, requires Phase 2 complete)
- Closing a tab produces no uncleaned-up subscription warnings in the browser console
- `npm run build` passes with no TypeScript or linting errors
- TypeScript types are satisfied — no `any` casts in `useRealtimeReports.ts` or the modified `Map.tsx`

### Dependencies

- Plan 3.1 must be complete (`Map.tsx` exists with `loadHeatmap` pattern and source named `"illness-reports"`)
- `lib/supabase-client.ts` must exist (Phase 1, Seb) and export `supabase`
- Supabase Realtime must be enabled on `reports` table (Seb's dashboard action)
- Full integration test (two-tab realtime) requires Phase 2 API to be complete — but the subscription wiring and WebSocket connection can be verified before Phase 2 is done

---

## Git Workflow

Follow `.claude/rules/git-workflow.md` exactly:

1. `git checkout main && git pull origin main`
2. `git checkout -b feature/map-realtime`
3. Commit each logical change with conventional commit format:
   - `feat: add mock heatmap GeoJSON for dev` (after Task 1 of Plan 3.1)
   - `feat: add MapLibre GL heatmap component` (after Task 2 of Plan 3.1)
   - `feat: wire Map component to root page` (after Task 3 of Plan 3.1)
   - `feat: add useRealtimeReports hook` (after Task 1 of Plan 3.2)
   - `feat: wire realtime subscription into Map` (after Task 2 of Plan 3.2)
4. After `/gsd:verify-work` passes: merge to main and delete branch

Never use `git add .`. Stage only files owned by Cedric (`components/`, `app/`, `hooks/`, `public/`). Do not touch `supabase/`, `lib/`, `app/api/`, or `types/`.
