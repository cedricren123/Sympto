# Phase 4: Report Flow — Discussion Log

**Date:** 2026-04-04
**Areas discussed:** Form Presentation, Location Handling, Post-Submit Success, Recovery Entry Point

---

## Area 1: Form Presentation

**Q:** How does the 4-step form appear when the FAB is tapped? (Bottom drawer / full-screen overlay / centered modal)
**A:** Bottom drawer (slide up, ~75% screen, map partially visible behind)

---

## Area 2: Location Handling (Step 3)

**Q 3a:** What's shown in the location step?
**A:** Mini Leaflet map with draggable pin

**Follow-up:** Draggable pin only, or add text search too?
**A:** Add text search too (Nominatim / OpenStreetMap geocoding)

**Q 3b:** When does geolocation trigger?
**A:** Auto on step entry — GPS fires on reaching Step 3, pin drops on detected location

---

## Area 3: Post-Submit Success State

**Q 3a:** What does the success view look like?
**A:** Replaces form steps in the drawer (drawer stays open, content swaps to success screen)

**Q 3b:** How does the user dismiss it?
**A:** Manual close only — X button, no auto-dismiss

---

## Area 4: Recovery Form Entry Point

**Q:** When "I'm better now" is tapped in the `···` menu, how does RecoveryForm appear?
**A:** Inline in the menu — menu expands with a compact code input + submit button inside the dropdown
