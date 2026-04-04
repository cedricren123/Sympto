"use client";
import { useEffect, useRef, useState } from "react";
import maplibregl, { GeoJSONSource, LngLatBoundsLike } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

const MONTREAL_CENTER: [number, number] = [-73.5674, 45.5019];
const MONTREAL_ZOOM = 11;
const MONTREAL_BOUNDS: LngLatBoundsLike = [
  [-74.1, 45.35],
  [-73.3, 45.75],
];
const SNAP_ENVELOPE: LngLatBoundsLike = [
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
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (map.current || !mapContainer.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: `https://tiles.stadiamaps.com/styles/alidade_smooth_dark.json?api_key=${process.env.NEXT_PUBLIC_STADIA_MAPS_API_KEY}`,
      center: MONTREAL_CENTER,
      zoom: MONTREAL_ZOOM,
    });

    // Soft bounds snap-back (D-09): free pan but snap back if too far from Montreal
    map.current.on("dragend", () => {
      if (!map.current) return;
      const center = map.current.getCenter();
      const envelope = maplibregl.LngLatBounds.convert(SNAP_ENVELOPE);
      if (!envelope.contains(center)) {
        map.current.fitBounds(MONTREAL_BOUNDS, { animate: true, duration: 800 });
      }
    });

    map.current.on("load", () => {
      if (!map.current) return;

      // Add empty GeoJSON source — data loaded after map is ready
      map.current.addSource("illness-reports", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });

      // Heatmap layer (D-04, D-05, D-06)
      map.current.addLayer({
        id: "illness-heat",
        type: "heatmap",
        source: "illness-reports",
        paint: {
          // Weight each point by its weight property
          "heatmap-weight": [
            "interpolate",
            ["linear"],
            ["get", "weight"],
            0,
            0,
            1,
            1,
          ],
          // Increase intensity at higher zoom levels
          "heatmap-intensity": [
            "interpolate",
            ["linear"],
            ["zoom"],
            8,
            1,
            14,
            4,
          ],
          // Cool color palette: blue → violet → fuchsia → pink (D-04)
          "heatmap-color": [
            "interpolate",
            ["linear"],
            ["heatmap-density"],
            0,
            "rgba(0,0,0,0)",
            0.15,
            "rgb(37,99,235)",
            0.4,
            "rgb(124,58,237)",
            0.7,
            "rgb(192,38,211)",
            1,
            "rgb(236,72,153)",
          ],
          // Tighter radius at low zoom, wider at high zoom (D-05)
          "heatmap-radius": [
            "interpolate",
            ["linear"],
            ["zoom"],
            8,
            12,
            12,
            20,
            14,
            30,
          ],
          // Start invisible — fade in after data loads (D-11)
          "heatmap-opacity": 0,
        },
      });

      // Load heatmap data with retry (D-11, D-12)
      async function loadHeatmap(attempt = 1) {
        if (!map.current) return;
        try {
          const res = await fetch(HEATMAP_URL);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          (map.current.getSource("illness-reports") as GeoJSONSource).setData(
            data
          );
          // Fade in the heatmap layer after data is loaded (D-11)
          map.current.setPaintProperty(
            "illness-heat",
            "heatmap-opacity-transition",
            { duration: 600, delay: 0 }
          );
          map.current.setPaintProperty("illness-heat", "heatmap-opacity", 1);
        } catch {
          // Retry once after 3 seconds; silent fail on second attempt (D-12)
          if (attempt === 1) {
            setTimeout(() => loadHeatmap(2), 3000);
          }
          // attempt === 2: silent fail — map remains functional without heatmap
        }
      }

      loadHeatmap();
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  function handleLocateMe() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        map.current?.flyTo({
          center: [position.coords.longitude, position.coords.latitude],
          zoom: 14,
        });
      },
      () => {
        // Silently ignore permission denial (D-10)
      }
    );
  }

  return (
    <div className="relative w-full h-screen">
      {/* Map canvas fills the full screen */}
      <div ref={mapContainer} className="absolute inset-0" />

      {/* Top-right overflow menu (D-03) */}
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className="bg-white/90 rounded-full px-3 py-2 shadow text-gray-700 text-sm font-medium"
          aria-label="Open menu"
        >
          &middot;&middot;&middot;
        </button>
        {menuOpen && (
          <div className="mt-2 bg-white rounded-xl shadow-xl p-2 min-w-[160px]">
            <div
              className="text-sm text-gray-800 px-3 py-2 hover:bg-gray-100 rounded-lg cursor-pointer"
              onClick={() => setMenuOpen(false)}
            >
              {/* TODO: wire to recovery flow in Phase 4 */}
              I&apos;m better now
            </div>
          </div>
        )}
      </div>

      {/* Bottom-right locate-me button (D-10) */}
      <button
        onClick={handleLocateMe}
        className="absolute bottom-24 right-4 z-10 bg-white/90 rounded-full p-3 shadow-lg"
        aria-label="Locate me"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#374151"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="10" r="3" />
          <path d="M12 2a8 8 0 0 1 8 8c0 5.25-8 14-8 14S4 15.25 4 10a8 8 0 0 1 8-8z" />
        </svg>
      </button>

      {/* Bottom-center FAB — placeholder for Phase 4 report form (D-02) */}
      <button
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 bg-pink-500 hover:bg-pink-600 text-white rounded-full px-8 py-4 shadow-xl text-base font-semibold"
        onClick={() => {
          // TODO: wire to ReportForm in Phase 4
        }}
      >
        Report illness
      </button>
    </div>
  );
}
