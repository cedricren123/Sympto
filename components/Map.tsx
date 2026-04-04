"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HeatLatLngTuple, HeatLayer, Map as LeafletMap } from "leaflet";
import {
  CalendarDays,
  ChartColumnIncreasing,
  Clock3,
  FilterX,
  Hospital,
  MapPinned,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ComboboxDemo, MenuToggleButton } from "@/components/ui/demo";
import {
  Filter,
  FilterOperator,
  FilterType,
  ReportTypeOption,
  Timeframe,
} from "@/components/ui/filters";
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
const FALLBACK_ILLNESSES = ["Cold", "Flu", "Gastro", "COVID", "Other"];
const UNKNOWN_ILLNESS_LABEL = "Unspecified symptoms";
const MILLIS_PER_DAY = 1000 * 60 * 60 * 24;
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_HEATMAP === "true";

const MONTREAL_HOSPITALS = [
  { name: "Montreal General Hospital", lat: 45.4975, lng: -73.5877 },
  { name: "Royal Victoria Hospital (MUHC Glen)", lat: 45.4741, lng: -73.6011 },
  { name: "Jewish General Hospital", lat: 45.4914, lng: -73.6264 },
  { name: "Hôpital Maisonneuve-Rosemont", lat: 45.5558, lng: -73.5545 },
  { name: "Hôpital du Sacré-Cœur de Montréal", lat: 45.5394, lng: -73.6833 },
  { name: "CHUM (Centre hospitalier de l'Université de Montréal)", lat: 45.5105, lng: -73.5604 },
  { name: "Hôpital Sainte-Justine", lat: 45.4993, lng: -73.6242 },
  { name: "St. Mary's Hospital", lat: 45.4746, lng: -73.6064 },
  { name: "Hôpital Jean-Talon", lat: 45.5395, lng: -73.6084 },
  { name: "Lakeshore General Hospital", lat: 45.4504, lng: -73.7988 },
  { name: "Santa Cabrini Hospital", lat: 45.5479, lng: -73.5855 },
  { name: "Institut de cardiologie de Montréal", lat: 45.5521, lng: -73.5539 },
  { name: "Hôpital de Verdun", lat: 45.4618, lng: -73.5743 },
] as const;

type StatsView = "daily" | "monthly" | "illnesses";
type RecoveryStatus = "idle" | "loading" | "success" | "error";

type HeatmapFeatureCollection = GeoJSON.FeatureCollection<
  GeoJSON.Point,
  { weight?: number; illness_type?: string | null; created_at?: string | null }
>;

type NormalizedFeature = {
  coordinates: [number, number];
  weight: number;
  illnessType: string;
  createdAt: string;
  reportType: ReportTypeOption;
};

type StatsSummary = {
  totalReports: number;
  todayReports: number;
  averageIntensity: number;
  topIllness: string;
  topIllnessCount: number;
  dailyBuckets: Array<{ label: string; value: number }>;
  monthlyBuckets: Array<{ label: string; value: number }>;
  illnessBuckets: Array<{ label: string; value: number; share: number }>;
};

function fallbackCreatedAt(index: number, weight: number) {
  const dayOffset = Math.max(0, Math.round((1 - weight) * 28) + (index % 5) * 3);
  return new Date(Date.now() - dayOffset * MILLIS_PER_DAY).toISOString();
}

function normalizeFeatures(data: HeatmapFeatureCollection): NormalizedFeature[] {
  return data.features
    .map((feature, index) => {
      const [lng, lat] = feature.geometry.coordinates;
      const weight = Math.max(feature.properties?.weight ?? 0.4, 0.15);
      const rawIllnessType = feature.properties?.illness_type?.trim();
      const illnessType = rawIllnessType
        ? rawIllnessType
        : USE_MOCK_DATA
          ? FALLBACK_ILLNESSES[index % FALLBACK_ILLNESSES.length]
          : UNKNOWN_ILLNESS_LABEL;
      const createdAt = feature.properties?.created_at || fallbackCreatedAt(index, weight);
      const reportType =
        rawIllnessType || USE_MOCK_DATA
          ? ReportTypeOption.KNOWN_ILLNESS
          : ReportTypeOption.UNSPECIFIED_SYMPTOMS;

      return {
        coordinates: [lng, lat] as [number, number],
        weight,
        illnessType,
        createdAt,
        reportType,
      };
    })
    .filter((feature) => Number.isFinite(feature.coordinates[0]) && Number.isFinite(feature.coordinates[1]));
}

function matchesTimeframe(createdAt: string, timeframe: Timeframe) {
  if (timeframe === Timeframe.ALL_TIME) {
    return true;
  }

  const createdAtTime = new Date(createdAt).getTime();
  if (!Number.isFinite(createdAtTime)) {
    return false;
  }

  const hoursSinceCreated = (Date.now() - createdAtTime) / (1000 * 60 * 60);

  switch (timeframe) {
    case Timeframe.PAST_24_HOURS:
      return hoursSinceCreated <= 24;
    case Timeframe.PAST_7_DAYS:
      return hoursSinceCreated <= 24 * 7;
    case Timeframe.PAST_30_DAYS:
      return hoursSinceCreated <= 24 * 30;
    case Timeframe.PAST_90_DAYS:
      return hoursSinceCreated <= 24 * 90;
    default:
      return true;
  }
}

function applyFilters(features: NormalizedFeature[], filters: Filter[]) {
  if (!filters.length) {
    return features;
  }

  return features.filter((feature) =>
    filters.every((filter) => {
      if (!filter.value.length) {
        return true;
      }

      switch (filter.type) {
        case FilterType.ILLNESS:
          return filter.operator === FilterOperator.IS_NOT
            ? !filter.value.includes(feature.illnessType)
            : filter.value.includes(feature.illnessType);
        case FilterType.TIMEFRAME:
          return matchesTimeframe(feature.createdAt, filter.value[0] as Timeframe);
        case FilterType.REPORT_TYPE:
          return filter.operator === FilterOperator.IS_NOT
            ? feature.reportType !== filter.value[0]
            : feature.reportType === filter.value[0];
        default:
          return true;
      }
    }),
  );
}

function buildStats(features: NormalizedFeature[]): StatsSummary {
  const now = new Date();
  const todayKey = now.toISOString().slice(0, 10);
  const dailyBuckets: Array<{ label: string; value: number }> = [];
  const monthlyBuckets: Array<{ label: string; value: number }> = [];
  const illnessMap = new Map<string, number>();

  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date(now);
    day.setDate(now.getDate() - i);
    const key = day.toISOString().slice(0, 10);
    const label = day.toLocaleDateString("en-CA", { weekday: "short" });
    const value = features.filter((feature) => feature.createdAt.slice(0, 10) === key).length;
    dailyBuckets.push({ label, value });
  }

  for (let i = 5; i >= 0; i -= 1) {
    const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const label = month.toLocaleDateString("en-CA", { month: "short" });
    const value = features.filter((feature) => {
      const createdAt = new Date(feature.createdAt);
      return createdAt >= month && createdAt < nextMonth;
    }).length;
    monthlyBuckets.push({ label, value });
  }

  for (const feature of features) {
    illnessMap.set(feature.illnessType, (illnessMap.get(feature.illnessType) ?? 0) + 1);
  }

  const illnessBuckets = Array.from(illnessMap.entries())
    .map(([label, value]) => ({
      label,
      value,
      share: features.length ? Math.round((value / features.length) * 100) : 0,
    }))
    .sort((a, b) => b.value - a.value);

  const topIllness = illnessBuckets[0];

  return {
    totalReports: features.length,
    todayReports: features.filter((feature) => feature.createdAt.slice(0, 10) === todayKey).length,
    averageIntensity: features.length
      ? Number((features.reduce((sum, feature) => sum + feature.weight, 0) / features.length).toFixed(2))
      : 0,
    topIllness: topIllness?.label ?? "No data yet",
    topIllnessCount: topIllness?.value ?? 0,
    dailyBuckets,
    monthlyBuckets,
    illnessBuckets,
  };
}

export default function HeatMapView() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const heatLayerRef = useRef<HeatLayer | null>(null);
  const youAreHereRef = useRef<import("leaflet").Marker | null>(null);
  const gpsWatchIdRef = useRef<number | null>(null);
  const hospitalMarkersRef = useRef<import("leaflet").Marker[]>([]);
  const [sidePanelOpen, setSidePanelOpen] = useState(false);
  const [statsView, setStatsView] = useState<StatsView>("daily");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [recoveryStatus, setRecoveryStatus] = useState<RecoveryStatus>("idle");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isMapReady, setIsMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [allFeatures, setAllFeatures] = useState<NormalizedFeature[]>([]);
  const [filters, setFilters] = useState<Filter[]>([]);
  const [showHospitals, setShowHospitals] = useState(true);

  const refreshHeatmap = useCallback(async () => {
    try {
      const response = await fetch(HEATMAP_URL, { cache: "no-store" });
      if (!response.ok) return;

      const data = (await response.json()) as HeatmapFeatureCollection;
      const normalized = normalizeFeatures(data);
      setAllFeatures(normalized);
    } catch {
      // Silent fail — next realtime event will retry naturally.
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

      L.control.zoom({ position: "bottomright" }).addTo(mapInstance);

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

      // Hospital / clinic markers
      const hospitalIcon = L.divIcon({
        className: "",
        html: `<div style="width:22px;height:22px;background:white;border-radius:50%;border:2px solid #60a5fa;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px rgba(0,0,0,0.18)"><svg width="11" height="11" viewBox="0 0 11 11" fill="none"><rect x="4.5" y="1" width="2" height="9" fill="#3b82f6"/><rect x="1" y="4.5" width="9" height="2" fill="#3b82f6"/></svg></div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
        popupAnchor: [0, -14],
      });
      for (const hospital of MONTREAL_HOSPITALS) {
        const marker = L.marker([hospital.lat, hospital.lng], { icon: hospitalIcon, interactive: true })
          .bindTooltip(hospital.name, { direction: "top", className: "hospital-tooltip", offset: [0, -4] });
        marker.addTo(mapInstance);
        hospitalMarkersRef.current.push(marker);
      }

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

      // "You are here" pulsing dot — silent GPS watch, no auto-fly
      const youAreHereIcon = L.divIcon({
        className: "",
        html: '<div class="you-are-here-dot"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      gpsWatchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          if (!isActive || !mapInstance) return;
          const { latitude, longitude } = position.coords;
          if (youAreHereRef.current) {
            youAreHereRef.current.setLatLng([latitude, longitude]);
          } else {
            const dot = L.marker([latitude, longitude], {
              icon: youAreHereIcon,
              interactive: false,
              zIndexOffset: -1,
            });
            dot.addTo(mapInstance);
            youAreHereRef.current = dot;
          }
        },
        () => {
          // Geolocation denied — fail silently, no dot shown
        },
        { enableHighAccuracy: true }
      );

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
      if (gpsWatchIdRef.current !== null) {
        navigator.geolocation.clearWatch(gpsWatchIdRef.current);
        gpsWatchIdRef.current = null;
      }
      youAreHereRef.current = null;
      for (const marker of hospitalMarkersRef.current) {
        marker.remove();
      }
      hospitalMarkersRef.current = [];
      cleanupListeners?.();
      heatLayer?.remove();
      heatLayerRef.current = null;
      mapInstance?.remove();
      if (map.current === mapInstance) {
        map.current = null;
      }
    };
  }, [refreshHeatmap]);

  const filteredFeatures = applyFilters(allFeatures, filters);
  const availableIllnesses = Array.from(new Set(allFeatures.map((feature) => feature.illnessType))).sort((a, b) =>
    a.localeCompare(b),
  );

  useEffect(() => {
    const points: HeatLatLngTuple[] = filteredFeatures.map((feature) => [
      feature.coordinates[1],
      feature.coordinates[0],
      feature.weight,
    ]);

    heatLayerRef.current?.setLatLngs(points);
  }, [filteredFeatures]);

  useEffect(() => {
    if (!map.current) return;
    for (const marker of hospitalMarkersRef.current) {
      if (showHospitals) {
        if (!map.current.hasLayer(marker)) marker.addTo(map.current);
      } else {
        if (map.current.hasLayer(marker)) marker.remove();
      }
    }
  }, [showHospitals]);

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
        setTimeout(() => {
          setRecoveryCode("");
          setRecoveryStatus("idle");
        }, 1600);
      } else {
        setRecoveryStatus("error");
      }
    } catch {
      setRecoveryStatus("error");
    }
  }

  function handleLocateMe() {
    // If watchPosition already has a fix, use it directly — avoids racing with the active watch
    if (youAreHereRef.current) {
      const { lat, lng } = youAreHereRef.current.getLatLng();
      map.current?.flyTo([lat, lng], 17, { animate: true, duration: 0.8 });
      return;
    }
    // Fallback: no fix yet, try a one-shot request
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        map.current?.flyTo([position.coords.latitude, position.coords.longitude], 17, {
          animate: true,
          duration: 0.8,
        });
      },
      () => {
        // Silently ignore permission denial.
      },
    );
  }

  const stats = buildStats(filteredFeatures);
  const chartData =
    statsView === "daily"
      ? stats.dailyBuckets
      : statsView === "monthly"
        ? stats.monthlyBuckets
        : stats.illnessBuckets.map((bucket) => ({ label: bucket.label, value: bucket.value }));
  const maxChartValue = Math.max(...chartData.map((item) => item.value), 1);
  const usesMockData = USE_MOCK_DATA;

  return (
    <div className="relative w-full bg-[#dbe6f3]" style={{ height: "100dvh" }}>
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

      <div
        className="absolute left-4 z-[700] flex max-w-[calc(100vw-2rem)] items-center gap-3"
        style={{ top: "max(1rem, calc(env(safe-area-inset-top) + 0.5rem))" }}
      >
        <MenuToggleButton open={sidePanelOpen} onToggle={() => setSidePanelOpen((prev) => !prev)} />

        <div
          className={`z-[620] flex max-w-[calc(100vw-6.5rem)] items-center gap-2 transition-all duration-200 ${
            sidePanelOpen ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <div className="w-fit max-w-full rounded-2xl border border-white/70 bg-white/90 px-2 py-1.5 shadow-lg backdrop-blur-md">
            <ComboboxDemo
              availableIllnesses={availableIllnesses}
              filters={filters}
              setFilters={setFilters}
              totalReports={allFeatures.length}
              visibleReports={filteredFeatures.length}
            />
          </div>

          <button
            onClick={() => setShowHospitals((prev) => !prev)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium shadow-sm backdrop-blur-md transition-colors ${
              showHospitals
                ? "border-blue-200/80 bg-white/90 text-blue-700"
                : "border-slate-200/70 bg-white/70 text-slate-400"
            }`}
            title={showHospitals ? "Hide hospitals & clinics" : "Show hospitals & clinics"}
          >
            <Hospital className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">Hospitals</span>
          </button>
        </div>
      </div>

      {!mapError && filters.length > 0 && filteredFeatures.length === 0 ? (
        <div className="absolute left-4 right-4 top-24 z-[650] rounded-2xl border border-amber-200 bg-white/92 p-4 shadow-lg backdrop-blur-md md:left-auto md:right-4 md:w-[320px]">
          <div className="flex items-start gap-3">
            <div className="rounded-2xl bg-amber-100 p-2 text-amber-700">
              <FilterX className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">No reports match these filters</p>
              <p className="mt-1 text-sm text-slate-500">
                Try a wider time frame or include more illnesses to bring data back onto the map.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {sidePanelOpen ? (
        <button
          className="absolute inset-0 z-[640] bg-slate-900/18 backdrop-blur-[1px]"
          onClick={() => setSidePanelOpen(false)}
          aria-label="Close side panel"
        />
      ) : null}

      <aside
        className={`absolute left-0 top-0 z-[650] h-full w-full max-w-[380px] border-r border-slate-200/80 bg-white/92 shadow-2xl backdrop-blur-xl transition-transform duration-300 ${
          sidePanelOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="border-b border-slate-200/80 px-5 pb-4 pt-20">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
              Sympto Dashboard
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Health snapshot</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Check your recovery code, spot current illness trends, and compare daily versus monthly activity.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto px-5 pb-6 pt-5">
            <section className="rounded-3xl border border-emerald-100 bg-emerald-50/80 p-4 shadow-sm shadow-emerald-100/50">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-white p-2 text-emerald-600 shadow-sm">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Recovery code</h3>
                  <p className="text-xs text-slate-500">Remove your report when you feel better.</p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <input
                  type="text"
                  value={recoveryCode}
                  onChange={(event) => {
                    setRecoveryCode(event.target.value.toUpperCase());
                    if (recoveryStatus === "error") setRecoveryStatus("idle");
                  }}
                  maxLength={6}
                  placeholder="Enter 6-character code"
                  className="w-full rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm font-mono tracking-[0.28em] text-slate-900 shadow-sm outline-none placeholder:font-sans placeholder:tracking-normal focus:border-emerald-400"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                />

                {recoveryStatus === "success" ? (
                  <p className="rounded-2xl bg-white px-3 py-2 text-sm font-medium text-emerald-700">
                    Your report has been removed.
                  </p>
                ) : recoveryStatus === "error" ? (
                  <p className="rounded-2xl bg-white px-3 py-2 text-sm font-medium text-rose-600">
                    We couldn&apos;t find that code. Please check and try again.
                  </p>
                ) : (
                  <p className="text-xs leading-5 text-slate-500">
                    Codes are case-insensitive. Once removed, your report will disappear from the live heatmap.
                  </p>
                )}

                <Button
                  className="h-11 w-full rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700"
                  disabled={recoveryCode.trim().length !== 6 || recoveryStatus === "loading"}
                  onClick={handleRecoverySubmit}
                >
                  {recoveryStatus === "loading" ? "Checking code..." : "Remove my report"}
                </Button>
              </div>
            </section>

            <section className="mt-5 rounded-3xl border border-slate-200/80 bg-white/90 p-4 shadow-sm shadow-slate-200/60">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-slate-100 p-2 text-slate-700">
                  <ChartColumnIncreasing className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Live statistics</h3>
                  <p className="text-xs text-slate-500">
                    {usesMockData
                      ? "Currently showing mock trends for design and testing."
                      : "Built from your current active reports feed."}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Active</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{stats.totalReports}</p>
                  {filters.length > 0 ? (
                    <p className="mt-1 text-xs text-slate-500">{allFeatures.length} total before filtering</p>
                  ) : null}
                </div>
                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Today</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{stats.todayReports}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Avg intensity</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{stats.averageIntensity}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Top illness</p>
                  <p className="mt-2 text-base font-semibold text-slate-900">{stats.topIllness}</p>
                  <p className="text-xs text-slate-500">{stats.topIllnessCount} reports</p>
                </div>
              </div>

              <div className="mt-5 flex gap-2 rounded-2xl bg-slate-100 p-1">
                {(["daily", "monthly", "illnesses"] as StatsView[]).map((view) => (
                  <button
                    key={view}
                    className={`flex-1 rounded-xl px-3 py-2 text-sm font-medium transition ${
                      statsView === view
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                    onClick={() => setStatsView(view)}
                  >
                    {view === "daily" ? "Daily" : view === "monthly" ? "Monthly" : "By illness"}
                  </button>
                ))}
              </div>

              <div className="mt-5 space-y-3">
                {chartData.map((item) => (
                  <div key={item.label}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-700">{item.label}</span>
                      <span className="text-slate-500">{item.value}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-sky-500 via-violet-500 to-pink-500"
                        style={{ width: `${Math.max((item.value / maxChartValue) * 100, item.value > 0 ? 12 : 0)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {statsView === "illnesses" ? (
                <div className="mt-5 space-y-2 rounded-2xl bg-slate-50 p-3">
                  {stats.illnessBuckets.map((bucket) => (
                    <div key={bucket.label} className="flex items-center justify-between text-sm">
                      <span className="text-slate-700">{bucket.label}</span>
                      <span className="font-medium text-slate-900">{bucket.share}%</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </section>

            <section className="mt-5 grid gap-3">
              <div className="rounded-2xl bg-slate-900 p-4 text-white">
                <div className="flex items-center gap-2 text-sm font-medium text-white/80">
                  <Stethoscope className="h-4 w-4" />
                  Most common illness
                </div>
                <p className="mt-3 text-2xl font-semibold">{stats.topIllness}</p>
                <p className="mt-1 text-sm text-white/70">Leading the current trend across the active map feed.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                    <Clock3 className="h-4 w-4" />
                    Daily
                  </div>
                  <p className="mt-2 text-xl font-semibold text-slate-900">
                    {stats.dailyBuckets.reduce((sum, bucket) => sum + bucket.value, 0)}
                  </p>
                  <p className="text-xs text-slate-500">Last 7 days of reporting activity</p>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                    <CalendarDays className="h-4 w-4" />
                    Monthly
                  </div>
                  <p className="mt-2 text-xl font-semibold text-slate-900">
                    {stats.monthlyBuckets.reduce((sum, bucket) => sum + bucket.value, 0)}
                  </p>
                  <p className="text-xs text-slate-500">Last 6 months of report history</p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                  <MapPinned className="h-4 w-4" />
                  Map guidance
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Filter by illness, timeframe, and report type to focus the live map on the signals you care about. Use it for neighborhood awareness, not diagnosis.
                </p>
              </div>
            </section>
          </div>
        </div>
      </aside>

      <button
        onClick={handleLocateMe}
        className="absolute right-4 z-[500] rounded-full bg-white/90 p-3 shadow-lg"
        style={{ bottom: "max(5.5rem, calc(env(safe-area-inset-bottom) + 1rem))" }}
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
        className="absolute left-1/2 z-[500] -translate-x-1/2 rounded-full bg-pink-500 px-8 py-4 text-base font-semibold text-white shadow-xl hover:bg-pink-600"
        style={{ bottom: "max(2rem, env(safe-area-inset-bottom))" }}
        onClick={() => setDrawerOpen(true)}
      >
        Report illness
      </button>

      <ReportForm open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
