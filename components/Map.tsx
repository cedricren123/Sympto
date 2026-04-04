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
        <div className="pointer-events-none absolute inset-x-0 top-4 z-20 mx-auto w-fit rounded-full bg-black/55 px-4 py-2 text-sm text-white backdrop-blur">
          Loading Montreal map...
        </div>
      ) : null}

      {mapError ? (
        <div className="absolute inset-x-4 top-4 z-20 rounded-2xl bg-red-950/85 p-4 text-sm text-red-100 shadow-xl backdrop-blur">
          {mapError}
        </div>
      ) : null}

      <div className="absolute right-4 top-4 z-10">
        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className="rounded-full bg-white/90 px-3 py-2 text-sm font-medium text-gray-700 shadow"
          aria-label="Open menu"
        >
          &middot;&middot;&middot;
        </button>
        {menuOpen ? (
          <div className="mt-2 min-w-[160px] rounded-xl bg-white p-2 shadow-xl">
            <div
              className="cursor-pointer rounded-lg px-3 py-2 text-sm text-gray-800 hover:bg-gray-100"
              onClick={() => setMenuOpen(false)}
            >
              I&apos;m better now
            </div>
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
