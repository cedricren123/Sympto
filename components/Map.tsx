"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HeatLatLngTuple, HeatLayer, Map as LeafletMap } from "leaflet";
import { useRealtimeReports } from "@/hooks/useRealtimeReports";
import ReportForm from "@/components/ReportForm";

const MONTREAL_CENTER: [number, number] = [45.5019, -73.5674];
const MONTREAL_ZOOM = 11;
const MONTREAL_BOUNDS: [[number, number], [number, number]] = [
  [45.35, -74.1],
  [45.75, -73.3],
];
const SNAP_ENVELOPE: [[number, number], [number, number]] = [
  [44.5, -75.5],
  [46.5, -71.5],
];
const HEATMAP_URL =
  process.env.NEXT_PUBLIC_USE_MOCK_HEATMAP === "true"
    ? "/mock-heatmap.json"
    : "/api/heatmap";
const TILE_URL = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png";
const TILE_SUBDOMAINS = ["a", "b", "c", "d"];
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

type HeatmapFeatureCollection = GeoJSON.FeatureCollection<GeoJSON.Point, { weight?: number }>;

export default function Map() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const heatLayerRef = useRef<HeatLayer | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [recoveryExpanded, setRecoveryExpanded] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState("");
  const [recoveryStatus, setRecoveryStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isMapReady, setIsMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  const refreshHeatmap = useCallback(async () => {
    try {
      const response = await fetch(HEATMAP_URL, { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as HeatmapFeatureCollection;
      const points: HeatLatLngTuple[] = data.features
        .map((feature) => {
          const [lng, lat] = feature.geometry.coordinates;
          const weight = feature.properties?.weight ?? 0.4;
          return [lat, lng, Math.max(weight, 0.15)] as HeatLatLngTuple;
        })
        .filter((point) => Number.isFinite(point[0]) && Number.isFinite(point[1]));
      heatLayerRef.current?.setLatLngs(points);
    } catch {
      // Silent fail — next realtime event will retry naturally
    }
  }, []);

  useRealtimeReports(refreshHeatmap);

  useEffect(() => {
    let isActive = true;
    let mapInstance: LeafletMap | null = null;
    let heatLayer: HeatLayer | null = null;

    const initializeMap = async () => {
      if (map.current || !mapContainer.current) return;

      const leafletModule = await import("leaflet");
      const L = leafletModule.default;
      (globalThis as typeof globalThis & { L?: typeof leafletModule.default }).L = L;
      await import("leaflet.heat");
      if (!isActive || !mapContainer.current) return;

      const container = mapContainer.current;
      container.innerHTML = "";

      mapInstance = L.map(container, {
        center: MONTREAL_CENTER,
        zoom: MONTREAL_ZOOM,
        zoomControl: false,
        attributionControl: false,
        preferCanvas: true,
      });
      map.current = mapInstance;

      L.control
        .zoom({
          position: "bottomright",
        })
        .addTo(mapInstance);

      L.control
        .attribution({
          position: "bottomleft",
          prefix: false,
        })
        .addTo(mapInstance)
        .addAttribution(TILE_ATTRIBUTION);

      L.tileLayer(TILE_URL, {
        subdomains: TILE_SUBDOMAINS,
        maxZoom: 19,
        crossOrigin: true,
      }).addTo(mapInstance);

      heatLayer = L.heatLayer([], {
        radius: 28,
        blur: 24,
        maxZoom: 14,
        minOpacity: 0.25,
        gradient: {
          0.15: "#2563eb",
          0.4: "#7c3aed",
          0.7: "#c026d3",
          1: "#ec4899",
        },
      }).addTo(mapInstance);
      heatLayerRef.current = heatLayer;

      const envelopeBounds = L.latLngBounds(SNAP_ENVELOPE);
      const handleDragEnd = () => {
        if (!mapInstance) return;
        if (!envelopeBounds.contains(mapInstance.getCenter())) {
          mapInstance.fitBounds(MONTREAL_BOUNDS, { animate: true, duration: 0.8 });
        }
      };

      const handleResize = () => {
        mapInstance?.invalidateSize();
      };

      mapInstance.on("dragend", handleDragEnd);
      window.addEventListener("resize", handleResize);

      mapInstance.whenReady(async () => {
        try {
          handleResize();
          await refreshHeatmap();
          if (isActive) {
            setIsMapReady(true);
          }
        } catch (error) {
          if (isActive) {
            setMapError(error instanceof Error ? error.message : "Unable to load the map.");
          }
        }
      });

      return () => {
        mapInstance?.off("dragend", handleDragEnd);
        window.removeEventListener("resize", handleResize);
      };
    };

    let cleanupListeners: (() => void) | undefined;

    void initializeMap()
      .then((cleanup) => {
        cleanupListeners = cleanup;
      })
      .catch((error) => {
        if (isActive) {
          setMapError(error instanceof Error ? error.message : "Unable to initialize the map.");
        }
      });

    return () => {
      isActive = false;
      cleanupListeners?.();
      heatLayer?.remove();
      heatLayerRef.current = null;
      mapInstance?.remove();
      if (map.current === mapInstance) {
        map.current = null;
      }
    };
  }, [refreshHeatmap]);

  function handleMenuClose() {
    setMenuOpen(false);
    setRecoveryExpanded(false);
    setRecoveryCode("");
    setRecoveryStatus("idle");
  }

  async function handleRecoverySubmit() {
    if (!recoveryCode.trim()) return;
    setRecoveryStatus("loading");
    try {
      const res = await fetch("/api/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recovery_code: recoveryCode.trim().toUpperCase() }),
      });
      if (res.ok) {
        setRecoveryStatus("success");
        void refreshHeatmap();
        setTimeout(handleMenuClose, 1800);
      } else {
        setRecoveryStatus("error");
      }
    } catch {
      setRecoveryStatus("error");
    }
  }

  function handleLocateMe() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        map.current?.flyTo([position.coords.latitude, position.coords.longitude], 14, {
          animate: true,
          duration: 0.8,
        });
      },
      () => {
        // Silently ignore permission denial (D-10)
      }
    );
  }

  return (
    <div className="relative h-screen w-full bg-[#dbe6f3]">
      <div ref={mapContainer} className="absolute inset-0" />

      {!isMapReady && !mapError ? (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/60 backdrop-blur-sm">
          <span className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-pink-500 border-t-transparent" />
          <p className="mt-3 text-sm text-gray-500">Loading map...</p>
        </div>
      ) : null}

      {mapError ? (
        <div className="absolute inset-x-4 top-4 z-20 rounded-2xl bg-red-950/85 p-4 text-sm text-red-100 shadow-xl backdrop-blur">
          {mapError}
        </div>
      ) : null}

      <div className="absolute right-4 top-4 z-10">
        <button
          onClick={() => menuOpen ? handleMenuClose() : setMenuOpen(true)}
          className="rounded-full bg-white/90 px-3 py-2 text-sm font-medium text-gray-700 shadow"
          aria-label="Open menu"
        >
          &middot;&middot;&middot;
        </button>
        {menuOpen ? (
          <div className="mt-2 min-w-[200px] rounded-xl bg-white p-2 shadow-xl">

            {/* "I'm better now" row — always visible */}
            <div
              className="cursor-pointer rounded-lg px-3 py-2 min-h-[44px] text-sm text-gray-800 hover:bg-gray-100 flex items-center justify-between"
              onClick={() => setRecoveryExpanded((prev) => !prev)}
            >
              <span>I&apos;m better now</span>
              {/* Chevron: rotates when expanded */}
              <svg
                className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${recoveryExpanded ? "rotate-180" : ""}`}
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>

            {/* Inline expansion */}
            {recoveryExpanded ? (
              <div className="px-3 pb-2 pt-1">

                {/* Success state */}
                {recoveryStatus === "success" ? (
                  <p className="text-sm text-green-700 font-medium py-2 text-center">
                    Your report has been removed
                  </p>
                ) : (
                  <>
                    <input
                      type="text"
                      value={recoveryCode}
                      onChange={(e) => {
                        setRecoveryCode(e.target.value.toUpperCase());
                        if (recoveryStatus === "error") setRecoveryStatus("idle");
                      }}
                      maxLength={6}
                      placeholder="Enter 6-char code"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm font-mono tracking-widest text-gray-900 placeholder:font-sans placeholder:tracking-normal focus:border-pink-400 focus:outline-none"
                      autoCapitalize="characters"
                      autoCorrect="off"
                      spellCheck={false}
                    />

                    {/* Inline error */}
                    {recoveryStatus === "error" ? (
                      <p className="mt-1 text-xs text-red-600">
                        Code not found. Check and try again.
                      </p>
                    ) : null}

                    <button
                      onClick={handleRecoverySubmit}
                      disabled={recoveryCode.trim().length !== 6 || recoveryStatus === "loading"}
                      className="mt-2 w-full rounded-full bg-pink-500 py-2 text-sm font-semibold text-white disabled:opacity-40 active:bg-pink-600"
                    >
                      {recoveryStatus === "loading" ? (
                        <span className="flex items-center justify-center gap-2">
                          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          Checking...
                        </span>
                      ) : (
                        "Remove my report"
                      )}
                    </button>
                  </>
                )}
              </div>
            ) : null}

          </div>
        ) : null}
      </div>

      <button
        onClick={handleLocateMe}
        className="absolute bottom-24 right-4 z-[500] rounded-full bg-white/90 p-3 shadow-lg"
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

      <button
        onClick={() => setDrawerOpen(true)}
        className="absolute bottom-8 left-1/2 z-[500] -translate-x-1/2 rounded-full bg-pink-500 px-8 py-4 text-base font-semibold text-white shadow-xl hover:bg-pink-600"
      >
        Report illness
      </button>
      <ReportForm open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
