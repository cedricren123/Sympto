# Phase 3: Map & Realtime - Research

**Researched:** 2026-04-04
**Domain:** MapLibre GL JS + Supabase Realtime + Next.js App Router
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** Full-screen map — map fills the entire viewport. All UI elements float as overlays on top.
- **D-02:** Primary action = bottom-center FAB for report submission.
- **D-03:** Top-right `···` overflow menu for secondary actions. Minimal — must not compete visually with the heatmap.
- **D-04:** Cool color palette: blue → purple → pink.
- **D-05:** Tight radius, high contrast. Blobs form only where reports are dense.
- **D-06:** Low-density reports render as faint spots. No artificial inflation of sparse data.
- **D-07:** On Supabase Realtime INSERT event: re-fetch full `/api/heatmap` and replace the map source data. Do not append points directly.
- **D-08:** `public/mock-heatmap.json` (~20 Montreal points) as dev fallback, toggled via `NEXT_PUBLIC_USE_MOCK_HEATMAP=true`.
- **D-09:** Free pan + zoom with soft Montreal bounds. Snap back if user drags far outside city. No hard locks.
- **D-10:** "Locate me" button on the map, bottom-right near zoom controls.
- **D-11:** Map tiles render immediately. Heatmap layer fades in once `/api/heatmap` responds. No blocking spinner.
- **D-12:** On fetch failure: retry once after 3 seconds. Silent fail after second failure.

### Claude's Discretion

- Exact zoom level and lat/lng center coordinates for Montreal (standard: `[-73.5674, 45.5019]`, zoom 11).
- Placement of "locate me" button (bottom-right near zoom controls is standard).
- Tailwind classes and component file structure within `components/`.
- Exact Realtime subscription channel configuration (table name, event filter).
- Animation duration for heatmap fade-in on load.

### Deferred Ideas (OUT OF SCOPE)

- Global / multi-city support (post-hackathon).
- Realtime debouncing / batching rapid inserts.
- Toast notifications for errors.

</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| HEAT-03 | MapLibre GL heatmap layer renders points with recency-based intensity | Heatmap layer spec, `heatmap-weight` from GeoJSON `weight` property, color stops pattern |
| HEAT-04 | Map is scoped to Montreal (default bounds centered on Montreal) | `maxBounds` hard-lock vs. dragend snap-back; Montreal coordinates confirmed |
| HEAT-05 | Heatmap loads on page mount from `/api/heatmap` | `fetch` in `useEffect` after map `load` event, `setData()` on GeoJSON source |
| REAL-01 | Supabase Realtime subscription on `reports` table triggers client-side re-fetch of `/api/heatmap` | Supabase v2 `postgres_changes` INSERT channel, `useEffect` cleanup pattern |
| REAL-02 | New reports appear on all connected clients' heatmaps without page refresh | Full replace via `source.setData()` on Realtime callback |

</phase_requirements>

---

## Summary

Phase 3 builds the entire client-side map experience: a full-screen MapLibre GL heatmap centered on Montreal, fed from `/api/heatmap` and kept live via Supabase Realtime. The code is entirely Cedric-owned (`components/`, `app/`, `hooks/`, `public/`).

MapLibre GL 5.x is the current stable release (verified against npm registry). It carries the same `window`-dependent browser requirement as Mapbox GL v1, so it cannot run in a Node/SSR context. The canonical Next.js App Router pattern is to mark `Map.tsx` with `"use client"`, wrap the map `div` with `useRef`, initialize in `useEffect`, and guard against React Strict Mode double-mount with a `map.current` null-check. Dynamic import with `ssr: false` is a valid alternative but the `"use client"` + `useEffect` guard is simpler for a single component.

Stadia Maps provides vector tile styles as a single JSON style URL. API key authentication is done by appending `?api_key=YOUR_KEY` to the style URL — no `transformRequest` needed for the style endpoint. The recommended free-tier style for a dark heatmap overlay is `alidade_smooth_dark`; `alidade_smooth` (light) is the fallback.

Supabase Realtime v2 (`@supabase/supabase-js` 2.x) uses a channel-based API. The INSERT subscription on the `reports` table is three lines of setup and one line of cleanup — no separate package is required.

**Primary recommendation:** Build `Map.tsx` as a single `"use client"` component. Use `useRef` for the map instance. Add the Supabase subscription inside the same `useEffect` (or extract to `hooks/useRealtimeReports.ts`). Use `source.setData()` for both initial load and Realtime refresh.

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| maplibre-gl | 5.22.0 | WebGL map rendering, heatmap layer | Project-mandated; open-source Mapbox GL fork |
| @supabase/supabase-js | 2.101.1 | Supabase client + Realtime subscription | Project-mandated; v2 is current stable |
| next | 16.2.2 | App Router, `"use client"` directive | Project-mandated |

**Version verification (run against npm registry 2026-04-04):**

```bash
npm view maplibre-gl version       # 5.22.0
npm view @supabase/supabase-js version  # 2.101.1
npm view next version              # 16.2.2
```

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| (none new) | — | All deps already in project stack | — |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `"use client"` + useEffect | `next/dynamic` with `ssr: false` | Both work; `"use client"` is cleaner for a self-contained component with no page-level code splitting requirement |
| `source.setData()` | Append to existing FeatureCollection | Append is fragile with duplicate IDs on reconnect; full replace is idempotent |
| Inline subscription in `Map.tsx` | `hooks/useRealtimeReports.ts` | Either is valid; hook is cleaner if the subscription logic grows |

**Installation (if maplibre-gl is not yet in package.json — verify first):**

```bash
npm install maplibre-gl
```

`@supabase/supabase-js` is already expected as a project dep from Phase 1.

---

## Architecture Patterns

### Recommended File Structure

```
components/
└── Map.tsx              # Full-screen map, heatmap layer, Realtime subscription

hooks/
└── useRealtimeReports.ts  # (optional) Extract Supabase channel logic here

app/
└── page.tsx             # Renders <Map /> — server component that just imports Map

public/
└── mock-heatmap.json    # Static GeoJSON ~20 Montreal points
```

### Pattern 1: MapLibre GL in Next.js App Router

**What:** Mark the component `"use client"`. Initialize the map in `useEffect` using a `useRef` container div. Guard against React Strict Mode double-mount. Clean up on unmount.

**When to use:** Any time a browser-only library (access to `window`/WebGL) is used in App Router.

```typescript
// components/Map.tsx
// Source: MapTiler React docs + MapLibre official docs
"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export default function Map() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    // Guard: prevent double-mount in React Strict Mode
    if (map.current || !mapContainer.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: `https://tiles.stadiamaps.com/styles/alidade_smooth_dark.json?api_key=${process.env.NEXT_PUBLIC_STADIA_MAPS_API_KEY}`,
      center: [-73.5674, 45.5019], // Montreal
      zoom: 11,
    });

    map.current.on("load", () => {
      // Add heatmap source + layer here (see Pattern 2)
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  return (
    <div className="relative w-full h-screen">
      <div ref={mapContainer} className="absolute inset-0" />
      {/* Overlay UI elements here */}
    </div>
  );
}
```

**Critical:** `maplibre-gl/dist/maplibre-gl.css` must be imported in the component (or in `app/globals.css`). Without it, the map renders with broken controls.

**Note on `STADIA_MAPS_API_KEY`:** CLAUDE.md defines the env var as `STADIA_MAPS_API_KEY` (server-side only). For the map style URL, the key needs to be exposed to the browser. Two options:
1. Add `NEXT_PUBLIC_STADIA_MAPS_API_KEY` as a separate env var (copy of the same key value, browser-safe).
2. Fetch the map style URL from an API route that injects the key server-side (more secure).
**Recommendation:** Option 1 is faster for the hackathon. Tile API keys for public map tiles are routinely embedded in browser code — this is standard practice for Stadia Maps.

### Pattern 2: Heatmap Layer Spec (blue → purple → pink)

**What:** Add a GeoJSON source and heatmap layer after the map `load` event. Use `heatmap-weight` driven by the `weight` feature property (0–1 range expected from `/api/heatmap`). Tight radius, high contrast, cool palette.

```typescript
// Inside map.on("load", () => { ... })
// Source: MapLibre official heatmap example (maplibre.org/maplibre-gl-js/docs/examples/create-a-heatmap-layer/)

map.current!.addSource("illness-reports", {
  type: "geojson",
  data: { type: "FeatureCollection", features: [] }, // empty until fetch completes
});

map.current!.addLayer({
  id: "illness-heat",
  type: "heatmap",
  source: "illness-reports",
  paint: {
    // Weight: use the `weight` property from GeoJSON features (0 = old/light, 1 = new/heavy)
    "heatmap-weight": [
      "interpolate", ["linear"], ["get", "weight"],
      0, 0,
      1, 1,
    ],
    // Intensity scales with zoom — tighter blobs at higher zoom
    "heatmap-intensity": [
      "interpolate", ["linear"], ["zoom"],
      8, 1,
      14, 4,
    ],
    // Color palette: transparent → blue → purple → pink
    "heatmap-color": [
      "interpolate", ["linear"], ["heatmap-density"],
      0,   "rgba(0, 0, 0, 0)",
      0.15, "rgb(37, 99, 235)",    // blue-600
      0.4,  "rgb(124, 58, 237)",   // violet-600
      0.7,  "rgb(192, 38, 211)",   // fuchsia-700
      1,    "rgb(236, 72, 153)",   // pink-500
    ],
    // Tight radius: small blobs, neighborhood-scale only
    "heatmap-radius": [
      "interpolate", ["linear"], ["zoom"],
      8,  12,
      12, 20,
      14, 30,
    ],
    // Fade in on load — starts at 0, set to 1 after fetch
    "heatmap-opacity": 0,
  },
});
```

**Fade-in after data arrives:** After calling `source.setData(geojson)`, use `setPaintProperty` to animate opacity:

```typescript
(map.current!.getSource("illness-reports") as maplibregl.GeoJSONSource)
  .setData(geojsonData);

// Fade in the heatmap layer
map.current!.setPaintProperty("illness-heat", "heatmap-opacity", 1);
// For a transition, set the transition duration first:
map.current!.setPaintProperty("illness-heat", "heatmap-opacity-transition", {
  duration: 600,
  delay: 0,
});
map.current!.setPaintProperty("illness-heat", "heatmap-opacity", 1);
```

### Pattern 3: Fetch /api/heatmap with Retry

**What:** Fetch heatmap data on mount, retry once after 3s on failure, silent fail after retry.

```typescript
// Inside map.on("load", ...) or in a separate function
const HEATMAP_URL = process.env.NEXT_PUBLIC_USE_MOCK_HEATMAP === "true"
  ? "/mock-heatmap.json"
  : "/api/heatmap";

async function loadHeatmap(attempt = 1) {
  try {
    const res = await fetch(HEATMAP_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    const source = map.current?.getSource("illness-reports") as maplibregl.GeoJSONSource | undefined;
    if (!source) return;

    source.setData(data);

    // Fade in
    map.current?.setPaintProperty("illness-heat", "heatmap-opacity-transition", { duration: 600, delay: 0 });
    map.current?.setPaintProperty("illness-heat", "heatmap-opacity", 1);
  } catch {
    if (attempt === 1) {
      setTimeout(() => loadHeatmap(2), 3000);
    }
    // Silent fail after second attempt
  }
}
```

### Pattern 4: Update GeoJSON Source After Load

**What:** `(source as GeoJSONSource).setData(newData)` replaces the entire dataset and re-renders.

**Signature (verified from official docs):**

```typescript
// maplibre-gl GeoJSONSource.setData — two overloads:
setData(data: string | GeoJSON, waitForCompletion?: false): this
setData(data: string | GeoJSON, waitForCompletion: true): Promise<void>
```

**Usage:**

```typescript
const source = map.current!.getSource("illness-reports") as maplibregl.GeoJSONSource;
source.setData(freshGeoJson); // synchronous kick-off, returns `this`
```

### Pattern 5: Supabase Realtime — INSERT Subscription

**What:** Subscribe to new rows in the `reports` table. Re-fetch full heatmap on every INSERT.

**Source:** Supabase official docs — Subscribing to Database Changes

```typescript
// In useEffect (same as map init, or in hooks/useRealtimeReports.ts)
import { createClient } from "@supabase/supabase-js";

// lib/supabase-client.ts is Seb's file — import the shared client:
import { supabase } from "@/lib/supabase-client";

// Inside useEffect:
const channel = supabase
  .channel("reports-inserts")
  .on(
    "postgres_changes",
    { event: "INSERT", schema: "public", table: "reports" },
    (_payload) => {
      // Re-fetch full heatmap on any new report
      loadHeatmap();
    }
  )
  .subscribe();

// Cleanup:
return () => {
  channel.unsubscribe();
  map.current?.remove();
  map.current = null;
};
```

**Prerequisite (Seb's work):** Realtime must be enabled on the `reports` table in Supabase dashboard (Database → Replication → Enabled for `reports`).

### Pattern 6: Soft Montreal Bounds (Snap-Back)

**What:** Let user pan freely; if they drag far outside Montreal, snap back. Do NOT use `maxBounds` (hard lock — feels jarring on mobile). Use `dragend` + `fitBounds`.

```typescript
// Montreal bounding box (generous — covers island + immediate suburbs)
const MONTREAL_BOUNDS: maplibregl.LngLatBoundsLike = [
  [-74.1, 45.35],  // SW
  [-73.3, 45.75],  // NE
];

// Snap-back threshold: if center is outside a wider envelope, animate back
const SNAP_ENVELOPE: maplibregl.LngLatBoundsLike = [
  [-75.5, 44.5],
  [-71.5, 46.5],
];

map.current!.on("dragend", () => {
  const center = map.current!.getCenter();
  const envelope = maplibregl.LngLatBounds.convert(SNAP_ENVELOPE);
  if (!envelope.contains(center)) {
    map.current!.fitBounds(MONTREAL_BOUNDS, { animate: true, duration: 800 });
  }
});
```

**Key distinction:** `maxBounds` is set at `Map` construction time and prevents any pan beyond bounds (hard lock). The `dragend` listener is the soft snap-back approach specified in D-09.

**Configurability (per CONTEXT.md specifics):** Store `MONTREAL_BOUNDS` and default center as named constants at the top of `Map.tsx` (not inline magic numbers), so they are trivially replaced for multi-city v2.

### Anti-Patterns to Avoid

- **Importing maplibre-gl in a Server Component:** Will throw `window is not defined` at build time. Always `"use client"` for any component that imports maplibre-gl.
- **Forgetting `maplibre-gl/dist/maplibre-gl.css`:** Map renders without proper control icons and may have broken layout. Import it once — either in the Map component or in `app/globals.css`.
- **Appending to GeoJSON source instead of replacing:** Leads to duplicate points after reconnect. Always call `setData` with the full fresh FeatureCollection.
- **Not guarding double-mount:** React Strict Mode calls `useEffect` twice in dev. Without the `if (map.current) return` guard, two map instances are created on the same container div, causing WebGL context errors.
- **Using `maxBounds` for soft constraint:** Hard-locks pan, which feels broken on mobile pinch-zoom. Use the `dragend` snap-back pattern instead.
- **Using `STADIA_MAPS_API_KEY` (no NEXT_PUBLIC_ prefix) in browser code:** Next.js will strip server-only env vars from the client bundle. The key won't be present and map tiles will fail to load.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Map tile rendering | Custom tile fetcher/renderer | maplibre-gl | WebGL rendering, tile caching, retina support, WebWorker tile processing — thousands of edge cases |
| Heatmap density calculation | Custom density grid | maplibre-gl `heatmap` layer type | KDE smoothing, zoom-level density scaling, GPU-accelerated rendering built in |
| GeoJSON source refresh | Custom diffing/patching | `GeoJSONSource.setData()` | Re-tiles in a WebWorker, handles large datasets, manages tile cache invalidation |
| Realtime WebSocket management | Custom WebSocket client | Supabase Realtime channel API | Reconnection, presence, multiplexing, heartbeat all handled by the client library |

**Key insight:** MapLibre's heatmap layer is a proper KDE (kernel density estimation) implementation running on the GPU. A hand-rolled canvas overlay would miss zoom-level smoothing, GPU acceleration, and interaction with the tile renderer's reprojection pipeline.

---

## Common Pitfalls

### Pitfall 1: `window is not defined` on SSR

**What goes wrong:** Importing `maplibre-gl` at the module level in a component that runs on the server (or omitting `"use client"`) causes a build/runtime crash.

**Why it happens:** MapLibre accesses `window.devicePixelRatio`, `HTMLCanvasElement`, and WebGL APIs at import time.

**How to avoid:** Add `"use client"` at the top of every file that imports `maplibre-gl`. Verify no server component in the render tree imports `Map.tsx` without it being a client boundary.

**Warning signs:** Build error `ReferenceError: window is not defined`; or `TypeError: Cannot read properties of undefined (reading 'devicePixelRatio')`.

### Pitfall 2: React Strict Mode Double Map Init

**What goes wrong:** In development, the map mounts twice. Without a guard, two `maplibregl.Map` instances attach to the same container div. The second init destroys the first's WebGL context, producing a blank map or console errors.

**Why it happens:** React 18 Strict Mode deliberately invokes `useEffect` twice (mount → unmount → mount) in dev to surface cleanup bugs.

**How to avoid:** Guard with `if (map.current || !mapContainer.current) return;` at the top of `useEffect`. The cleanup function must set `map.current = null` after `map.remove()`.

**Warning signs:** Two `maplibregl` instances logged to console; blank map after hot reload; WebGL context lost errors.

### Pitfall 3: Map CSS Not Imported

**What goes wrong:** Map renders visually but zoom buttons have no icons, or the canvas has incorrect sizing/z-index behavior.

**Why it happens:** maplibre-gl ships control icons and base layout rules in its CSS bundle. Without it, the component is unstyled.

**How to avoid:** `import "maplibre-gl/dist/maplibre-gl.css";` in `Map.tsx` or `app/globals.css`. Only needed once per app.

**Warning signs:** Map container visible but no zoom/compass controls; map appears behind other elements.

### Pitfall 4: Stadia Maps API Key Not Exposed to Browser

**What goes wrong:** Map tiles fail to load; console shows 401 Unauthorized from `tiles.stadiamaps.com`.

**Why it happens:** `STADIA_MAPS_API_KEY` (no prefix) is stripped by Next.js from the client bundle. Only `NEXT_PUBLIC_*` vars are passed through.

**How to avoid:** Define `NEXT_PUBLIC_STADIA_MAPS_API_KEY` in `.env.local` (and `.env.example`). Reference it as `process.env.NEXT_PUBLIC_STADIA_MAPS_API_KEY` in `Map.tsx`. Coordinate with Seb before modifying `.env.example` (shared file).

**Warning signs:** Network tab shows 401 on `tiles.stadiamaps.com` requests; style JSON loads but tiles don't.

### Pitfall 5: Realtime Not Enabled on Table

**What goes wrong:** Supabase channel subscribes without error, but `INSERT` callbacks never fire.

**Why it happens:** Supabase Realtime requires explicit opt-in per table in the dashboard (Database → Replication). New projects have it disabled by default.

**How to avoid:** Ensure Seb (who owns `supabase/`) enables Realtime for the `reports` table in the Supabase dashboard, or via migration SQL: `ALTER TABLE reports REPLICA IDENTITY FULL;` plus enabling the table in Replication settings.

**Warning signs:** Channel status shows `SUBSCRIBED` but no events arrive; test by inserting a row manually in the Supabase table editor.

### Pitfall 6: Calling `setData` Before Source Exists

**What goes wrong:** Realtime callback fires during map initialization (before `map.on("load")` completes). `getSource("illness-reports")` returns `undefined`. Calling `.setData()` on undefined throws.

**Why it happens:** Map `load` event is async; Supabase subscription starts immediately.

**How to avoid:** Guard the Realtime callback: `const source = map.current?.getSource("illness-reports"); if (!source) return;`.

**Warning signs:** `Cannot read properties of undefined (reading 'setData')` in console.

---

## Code Examples

### Complete Map Component Skeleton

```typescript
// components/Map.tsx
// Source: MapLibre official docs + Supabase Realtime docs
"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { supabase } from "@/lib/supabase-client";

// Config constants — easy to update for multi-city v2
const MONTREAL_CENTER: [number, number] = [-73.5674, 45.5019];
const MONTREAL_ZOOM = 11;
const MONTREAL_BOUNDS: maplibregl.LngLatBoundsLike = [
  [-74.1, 45.35],
  [-73.3, 45.75],
];
const SNAP_ENVELOPE: maplibregl.LngLatBoundsLike = [
  [-75.5, 44.5],
  [-71.5, 46.5],
];

const HEATMAP_URL =
  process.env.NEXT_PUBLIC_USE_MOCK_HEATMAP === "true"
    ? "/mock-heatmap.json"
    : "/api/heatmap";

export default function Map() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (map.current || !mapContainer.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: `https://tiles.stadiamaps.com/styles/alidade_smooth_dark.json?api_key=${process.env.NEXT_PUBLIC_STADIA_MAPS_API_KEY}`,
      center: MONTREAL_CENTER,
      zoom: MONTREAL_ZOOM,
    });

    // Add navigation + locate-me controls
    map.current.addControl(new maplibregl.NavigationControl(), "bottom-right");
    map.current.addControl(
      new maplibregl.GeolocateControl({ trackUserLocation: false }),
      "bottom-right"
    );

    // Soft bounds snap-back
    map.current.on("dragend", () => {
      const center = map.current!.getCenter();
      const envelope = maplibregl.LngLatBounds.convert(SNAP_ENVELOPE);
      if (!envelope.contains(center)) {
        map.current!.fitBounds(MONTREAL_BOUNDS, { animate: true, duration: 800 });
      }
    });

    map.current.on("load", () => {
      // Source starts empty
      map.current!.addSource("illness-reports", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });

      // Heatmap layer — see Pattern 2 for full paint spec
      map.current!.addLayer({
        id: "illness-heat",
        type: "heatmap",
        source: "illness-reports",
        paint: {
          "heatmap-weight": ["interpolate", ["linear"], ["get", "weight"], 0, 0, 1, 1],
          "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 8, 1, 14, 4],
          "heatmap-color": [
            "interpolate", ["linear"], ["heatmap-density"],
            0,    "rgba(0, 0, 0, 0)",
            0.15, "rgb(37, 99, 235)",
            0.4,  "rgb(124, 58, 237)",
            0.7,  "rgb(192, 38, 211)",
            1,    "rgb(236, 72, 153)",
          ],
          "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 8, 12, 12, 20, 14, 30],
          "heatmap-opacity": 0,
        },
      });

      loadHeatmap();
    });

    // Supabase Realtime subscription
    const channel = supabase
      .channel("reports-inserts")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "reports" }, () => {
        loadHeatmap();
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
      map.current?.remove();
      map.current = null;
    };
  }, []);

  async function loadHeatmap(attempt = 1) {
    try {
      const res = await fetch(HEATMAP_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      const source = map.current?.getSource("illness-reports") as
        | maplibregl.GeoJSONSource
        | undefined;
      if (!source) return;

      source.setData(data);
      map.current?.setPaintProperty("illness-heat", "heatmap-opacity-transition", {
        duration: 600,
        delay: 0,
      });
      map.current?.setPaintProperty("illness-heat", "heatmap-opacity", 1);
    } catch {
      if (attempt === 1) setTimeout(() => loadHeatmap(2), 3000);
    }
  }

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <div ref={mapContainer} className="absolute inset-0" />
      {/* FAB: bottom-center */}
      {/* Overflow menu: top-right */}
    </div>
  );
}
```

### Mock Heatmap GeoJSON Structure

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": { "type": "Point", "coordinates": [-73.5674, 45.5019] },
      "properties": { "weight": 0.9 }
    }
  ]
}
```

The `weight` property must be 0–1 (matching the `heatmap-weight` interpolation range).

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Supabase Realtime v1 (`supabase.from('table').on(...)`) | v2 channel API (`supabase.channel().on('postgres_changes', ...)`) | @supabase/supabase-js v2 (2022) | Old API is removed in v2 — must use channel API |
| `next/dynamic` with `ssr: false` for map | `"use client"` + `useEffect` guard | Next.js App Router (Next 13+) | Both still valid; `"use client"` is simpler for App Router |
| Mapbox GL JS | MapLibre GL JS | MapLibre fork (2021, stable since) | Same API surface, no license restrictions, actively maintained |

**Deprecated/outdated:**

- `supabase.from('reports').on('INSERT', callback).subscribe()`: Removed in @supabase/supabase-js v2. Do not use.
- `mapboxgl.Map` (if someone imports Mapbox): Project uses maplibre-gl — the APIs are compatible but maplibre-gl is the correct package.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | npm install, dev server | Yes | v20.20.0 | — |
| npm | package management | Yes | 10.8.2 | — |
| maplibre-gl | Map rendering | Not yet installed (no package.json in repo root) | — | Must install: `npm install maplibre-gl` |
| @supabase/supabase-js | Realtime subscription | Not yet installed | — | Must install before Phase 3 runs (Phase 1 dep) |
| NEXT_PUBLIC_STADIA_MAPS_API_KEY | Tile rendering | Not yet set | — | Add to .env.local; coordinate with Seb on .env.example |
| NEXT_PUBLIC_USE_MOCK_HEATMAP | Dev mock toggle | Not yet set | — | Default to false; set to "true" in local dev to bypass Phase 2 |

**Note:** The project directory currently only has `CLAUDE.md` — no `package.json` exists yet. The Next.js project itself has not been scaffolded. Phase 3 assumes Phase 1 infrastructure (Next.js scaffold, Supabase client, env vars) is complete. Research has been done against published npm versions, not a local installation.

**Missing dependencies with no fallback:**
- Next.js project scaffold (Phase 1 prerequisite) — Phase 3 cannot proceed without it.
- `lib/supabase-client.ts` (Phase 1, Seb's file) — `Map.tsx` imports it for Realtime.

**Missing dependencies with fallback:**
- `NEXT_PUBLIC_STADIA_MAPS_API_KEY` — can use localhost without auth during dev (Stadia Maps allows unauthenticated requests from localhost). Set `STADIA_MAPS_API_KEY` in `.env.example` as already planned; add `NEXT_PUBLIC_` variant.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Not yet determined — project not scaffolded |
| Config file | Wave 0 gap — needs setup |
| Quick run command | `npm run lint && npm run type-check` (no unit test runner yet) |
| Full suite command | Same until test framework is added |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| HEAT-03 | Heatmap layer renders with weight-based intensity | Visual / manual smoke | `npm run build` (no type errors) | No — Wave 0 |
| HEAT-04 | Map defaults to Montreal | manual smoke | Load app, verify center | No — manual |
| HEAT-05 | Heatmap loads on mount from `/api/heatmap` | manual smoke | Load app with `NEXT_PUBLIC_USE_MOCK_HEATMAP=true`, verify blobs appear | No — manual |
| REAL-01 | Supabase INSERT triggers re-fetch | manual smoke | Insert row in Supabase dashboard, verify heatmap updates | No — manual |
| REAL-02 | Multi-client heatmap updates without page refresh | manual smoke | Open two tabs, report in one, verify other updates | No — manual |

**Note:** All Phase 3 requirements are UI/visual/realtime behaviors that do not have meaningful unit test coverage. The validation strategy is: TypeScript types catch API misuse at build time; manual smoke tests in browser confirm visual and realtime behavior. `npm run build` (Next.js production build) is the primary automated gate.

### Sampling Rate

- **Per task commit:** `npm run lint && npm run type-check`
- **Per wave merge:** `npm run build`
- **Phase gate:** `npm run build` green + manual smoke test (mock heatmap visible, soft bounds work, no console errors)

### Wave 0 Gaps

- [ ] `next.config.ts` — must allow maplibre-gl (no special config needed but confirm no webpack conflicts)
- [ ] `app/globals.css` — may need `@import "maplibre-gl/dist/maplibre-gl.css"` if not imported in component
- [ ] `.env.example` — add `NEXT_PUBLIC_STADIA_MAPS_API_KEY=` and `NEXT_PUBLIC_USE_MOCK_HEATMAP=false` (coordinate with Seb — shared file)
- [ ] `public/mock-heatmap.json` — create as part of Plan 3.1

---

## Open Questions

1. **Is `lib/supabase-client.ts` a named export or default export?**
   - What we know: It's Seb's file, not yet created.
   - What's unclear: Import path (`import { supabase } from "@/lib/supabase-client"` vs. default import).
   - Recommendation: Use `import { supabase } from "@/lib/supabase-client"` as a named export — coordinate with Seb before Plan 3.2 execution.

2. **Is Realtime enabled on the `reports` table?**
   - What we know: Supabase Realtime requires per-table opt-in.
   - What's unclear: Whether Seb's Phase 1 migrations include `REPLICA IDENTITY FULL` or dashboard Replication toggle.
   - Recommendation: Add a task in Plan 3.2 to verify Realtime is enabled. Seb owns this.

3. **Does `.env.example` already include `NEXT_PUBLIC_STADIA_MAPS_API_KEY`?**
   - What we know: CLAUDE.md lists `STADIA_MAPS_API_KEY` (no NEXT_PUBLIC_ prefix). The map component needs a browser-exposed version.
   - What's unclear: Whether Seb already added the NEXT_PUBLIC_ variant in Phase 1.
   - Recommendation: Coordinate with Seb before touching `.env.example` (shared file). Plan 3.1 should include an explicit coordination step.

4. **Stadia Maps style for dark background vs. light?**
   - What we know: `alidade_smooth_dark` provides a dark base that makes blue/purple/pink heatmap colors pop. `alidade_smooth` is the light alternative.
   - What's unclear: User preference was not explicitly stated in CONTEXT.md.
   - Recommendation: Default to `alidade_smooth_dark`. The cool color palette (D-04) reads better on dark.

---

## Project Constraints (from CLAUDE.md)

| Directive | Applies to Phase 3 |
|-----------|-------------------|
| Zero PII — no accounts, no device IDs, no exact locations | Map.tsx must not log geolocation coordinates; "Locate me" only re-centers the map view, never stores position |
| No care recommendations | No text on the map suggesting treatments |
| File ownership: Cedric owns `components/`, `app/`, `public/`, `hooks/` | Do not touch `supabase/`, `lib/`, `app/api/`, `types/` |
| Shared files (`package.json`, `.env.example`, `next.config.ts`, `tailwind.config.ts`) require coordination with Seb | Coordinate before adding `NEXT_PUBLIC_STADIA_MAPS_API_KEY` to `.env.example` |
| All Git operations follow `.claude/rules/git-workflow.md` | Branch `feature/map-realtime`, feature commits, merge to main after verify |
| `npm run lint` and `npm run build` must pass | All tasks must leave the build green |
| Must work on mobile | Map container must be `h-screen`, no horizontal scroll, touch targets ≥ 44px for FAB and overflow menu |

---

## Sources

### Primary (HIGH confidence)

- MapLibre GL JS official docs — heatmap layer example, GeoJSONSource.setData API, Map class API, restrict panning example
  - https://maplibre.org/maplibre-gl-js/docs/examples/create-a-heatmap-layer/
  - https://maplibre.org/maplibre-gl-js/docs/API/classes/GeoJSONSource/
  - https://maplibre.org/maplibre-gl-js/docs/API/classes/Map/
  - https://maplibre.org/maplibre-gl-js/docs/examples/restrict-map-panning-to-an-area/
- Supabase official docs — postgres_changes subscription, channel cleanup
  - https://supabase.com/docs/guides/realtime/subscribing-to-database-changes
- Stadia Maps official docs — style URL format, API key query parameter, available styles
  - https://docs.stadiamaps.com/tutorials/vector-maps-with-maplibre-gl-js/
  - https://docs.stadiamaps.com/themes/
- npm registry (verified 2026-04-04):
  - maplibre-gl@5.22.0
  - @supabase/supabase-js@2.101.1
  - next@16.2.2

### Secondary (MEDIUM confidence)

- MapTiler React docs — MapLibre + React useRef/useEffect pattern (verified against MapLibre official examples)
  - https://docs.maptiler.com/react/maplibre-gl-js/how-to-use-maplibre-gl-js/
- Supabase Realtime Next.js guide (page loaded but content was video-only; pattern cross-verified with official Realtime docs)

### Tertiary (LOW confidence — flag for validation)

- React Strict Mode double-mount behavior with useRef: described in community sources and React GitHub issues, not in MapLibre official docs. The `if (map.current) return` guard is a community consensus pattern — validate in dev.

---

## Metadata

**Confidence breakdown:**

- Standard stack: HIGH — verified against npm registry for exact versions
- Architecture patterns (MapLibre init, heatmap layer spec, setData): HIGH — verified from official MapLibre docs
- Stadia Maps tile URL + auth: HIGH — verified from official Stadia docs
- Supabase Realtime v2 channel API: HIGH — verified from official Supabase docs
- Soft bounds snap-back pattern: MEDIUM — MapLibre `dragend` + `fitBounds` verified in official docs; the specific snap-envelope threshold is a discretion call
- React Strict Mode double-mount guard: MEDIUM — community consensus, not in MapLibre official docs

**Research date:** 2026-04-04
**Valid until:** 2026-05-04 (stable libraries; Stadia Maps URLs have been stable for 2+ years)
