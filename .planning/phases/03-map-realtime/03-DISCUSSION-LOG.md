# Phase 3: Map & Realtime — Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-04
**Phase:** 03-map-realtime
**Areas discussed:** Map layout & placement, Heatmap visual style, Realtime update strategy, Mock data during dev, Map controls, Loading & error states

---

## Map Layout & Placement

### Map container

| Option | Description | Selected |
|--------|-------------|----------|
| Full-screen map, overlaid UI | Map fills entire viewport. UI floats as overlays. Standard for map-first apps. | ✓ |
| Page layout with map as a section | Traditional nav/header, map below. | |
| Split-screen | Map + content panel side by side. Awkward on mobile. | |

**User's choice:** Full-screen map, overlaid UI

### Primary action button

| Option | Description | Selected |
|--------|-------------|----------|
| Bottom center FAB | Large floating action button, thumb-reachable on mobile. | ✓ |
| Bottom sheet / drawer | Persistent panel with button + summary. | |
| Top right corner button | Less prominent, harder to reach on mobile. | |

**User's choice:** Bottom-center FAB

### Persistent UI elements

| Option | Description | Selected |
|--------|-------------|----------|
| Report button only | Minimal — heatmap is the hero. | |
| Report button + overflow menu | `···` menu in corner for recovery and future actions. Subtle, non-distracting. | ✓ |
| Report button + branding | Logo or app name in a corner. | |

**User's choice:** Option 2, with overflow menu (not a persistent recovery link). User clarified: should be a subtle menu, not competing with heatmap visually.

### Overflow menu placement

| Option | Description | Selected |
|--------|-------------|----------|
| Top right corner | Standard, out of thumb-reach, fine for secondary actions. | ✓ |
| Top left corner | Frees top-right for map controls. | |
| Bottom left corner | In thumb zone but cluttered near FAB. | |

**User's choice:** Top right corner

---

## Heatmap Visual Style

### Color palette

| Option | Description | Selected |
|--------|-------------|----------|
| Warm (yellow → orange → red) | Intuitive "danger/heat" feel. | |
| Cool (blue → purple → pink) | Informational, less alarming. | ✓ |
| Monochrome (transparent → opaque white) | Subtle, minimal. | |

**User's choice:** Cool (blue → purple → pink)

### Blob radius / intensity

| Option | Description | Selected |
|--------|-------------|----------|
| Tight radius, high contrast | Smaller blobs, density-driven clusters. Neighborhood-level clarity. | ✓ |
| Wide radius, soft gradient | "Fog of illness" — impressionistic but obscures density. | |
| Claude's discretion | MapLibre defaults. | |

**User's choice:** Tight radius, high contrast

### Low-density appearance

| Option | Description | Selected |
|--------|-------------|----------|
| Sparse dots barely visible | Honest data representation. Map tiles stay visible. | ✓ |
| Visible glow per report | Each report shows as a small blob even in isolation. | |
| Empty state overlay | Message shown below density threshold. | |

**User's choice:** Sparse dots barely visible

---

## Realtime Update Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Re-fetch full /api/heatmap | Simple, consistent with initial load. Minor network cost. | ✓ |
| Append point directly to map source | Faster but risk of drift from server state. | |
| Debounced re-fetch | Batch rapid inserts. More complex. | |

**User's choice:** Re-fetch full /api/heatmap on each INSERT event

---

## Mock Data During Dev

| Option | Description | Selected |
|--------|-------------|----------|
| Local mock GeoJSON file | `public/mock-heatmap.json`, env-var toggled. Unblocks Phase 3 from Phase 2. | ✓ |
| Assume Phase 2 is ready | No mock, creates hard dependency. | |
| Hardcoded points in component | Quick but messy to clean up. | |

**User's choice:** Local mock GeoJSON file

---

## Map Controls

### Pan / zoom

| Option | Description | Selected |
|--------|-------------|----------|
| Free pan + zoom, soft Montreal bounds | Initializes on Montreal, snaps back if dragged far. | ✓ |
| Fully locked to Montreal | Hard bounds, feels restrictive. | |
| Free pan + zoom, no bounds | MapLibre defaults, could scroll anywhere. | |

**User's choice:** Free pan + zoom, soft Montreal bounds. User noted: wants global expansion to be easy in the future.

### Locate me button

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, locate me button | Re-centers on GPS position. Standard mobile map UX. | ✓ |
| No — just center on Montreal | Simpler, one less permission prompt. | |

**User's choice:** Yes, locate me button

---

## Loading & Error States

### Initial load

| Option | Description | Selected |
|--------|-------------|----------|
| Tiles load first, heatmap fades in | Map immediately interactive. Heatmap appears on data arrival. | ✓ |
| Full-screen loading spinner | Blocks interaction, feels slower. | |
| Skeleton / placeholder heatmap | Complex, minimal payoff. | |

**User's choice:** Tiles load first, heatmap fades in

### On fetch failure

| Option | Description | Selected |
|--------|-------------|----------|
| Silent fail — map still shows | No crash, no error. User can still submit. | |
| Toast notification | Small dismissible message. | |
| Retry automatically then silent fail | Retry once after 3s, then silent fail. | ✓ |

**User's choice:** Retry once (3 seconds), then silent fail

---

## Claude's Discretion

- Montreal map center coordinates and default zoom level
- Locate-me button placement (bottom-right near zoom controls)
- Tailwind classes and component file structure
- Supabase Realtime subscription channel configuration
- Heatmap fade-in animation duration

## Deferred Ideas

- Global / multi-city support — post-hackathon
- Realtime debouncing — deferred, re-fetch per event is fine for v1
- Toast error notifications — deferred in favor of retry-then-silent-fail
