"use client";

import { useEffect, useRef, useState } from "react";

interface ReportFormProps {
  open: boolean;
  onClose: () => void;
}

// Steps:
// 1 = choice (know illness vs symptoms)
// 2 = illness chips (knows path) OR grouped symptoms (symptoms path)
// 3 = severity (symptoms path only)
// 4 = duration (symptoms path only)
// 5 = location
// 6 = submit/confirm
type Step = 1 | 2 | 3 | 4 | 5 | 6 | "success";

const ILLNESS_OPTIONS = [
  "Cold",
  "Flu",
  "COVID",
  "Stomach bug",
  "Strep throat",
  "Other",
] as const;

const SYMPTOM_GROUPS = [
  {
    label: "Respiratory",
    symptoms: ["Cough", "Runny nose", "Sore throat", "Shortness of breath"],
  },
  {
    label: "GI",
    symptoms: ["Nausea/vomiting", "Diarrhea", "Stomach cramps"],
  },
  {
    label: "General",
    symptoms: ["Fever", "Fatigue", "Headache", "Body aches", "Chills"],
  },
] as const;

const SEVERITY_OPTIONS = [
  { value: "mild", label: "Mild", desc: "off but still functional" },
  { value: "moderate", label: "Moderate", desc: "staying home today" },
  { value: "severe", label: "Severe", desc: "can barely get up" },
] as const;

const DURATION_OPTIONS = [
  "Today",
  "1–2 days ago",
  "3–5 days ago",
  "6+ days ago",
] as const;

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

export default function ReportForm({ open, onClose }: ReportFormProps) {
  const [step, setStep] = useState<Step>(1);
  const [knowsIllness, setKnowsIllness] = useState<boolean | null>(null);
  const [illnessType, setIllnessType] = useState<string | null>(null);
  const [otherIllnessText, setOtherIllnessText] = useState<string>("");
  const otherInputRef = useRef<HTMLInputElement | null>(null);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [severity, setSeverity] = useState<string | null>(null);
  const [duration, setDuration] = useState<string | null>(null);
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [recoveryCode, setRecoveryCode] = useState<string>("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copying, setCopying] = useState(false);

  // Step 5 mini-map state
  const miniMapRef = useRef<import("leaflet").Map | null>(null);
  const markerRef = useRef<import("leaflet").Marker | null>(null);
  const youAreHereRef = useRef<import("leaflet").Marker | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<NominatimResult[]>([]);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset state when drawer closes
  useEffect(() => {
    if (!open) {
      setStep(1);
      setKnowsIllness(null);
      setIllnessType(null);
      setSymptoms([]);
      setOtherIllnessText("");
      setSeverity(null);
      setDuration(null);
      setLat(null);
      setLng(null);
      setRecoveryCode("");
      setSubmitError(null);
      setCopying(false);
      setSearchQuery("");
      setSearchResults([]);
      setIsSubmitting(false);
    }
  }, [open]);

  // Initialize mini-map when step 5 is reached
  useEffect(() => {
    if (step !== 5) {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      if (miniMapRef.current) {
        miniMapRef.current.remove();
        miniMapRef.current = null;
        markerRef.current = null;
        youAreHereRef.current = null;
      }
      return;
    }

    let isActive = true;
    let LRef: typeof import("leaflet") | null = null;

    const initMiniMap = async () => {
      if (miniMapRef.current) return;

      const leafletModule = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      const L = leafletModule.default;
      LRef = L;

      if (!isActive) return;

      const container = document.getElementById("report-mini-map");
      if (!container) return;

      const mapInstance = L.map(container, {
        center: [45.5019, -73.5674],
        zoom: 13,
        zoomControl: true,
        attributionControl: false,
      });
      miniMapRef.current = mapInstance;

      // Tap on map to place/move pin
      mapInstance.on("click", (e: import("leaflet").LeafletMouseEvent) => {
        const { lat: clickLat, lng: clickLng } = e.latlng;
        if (markerRef.current) {
          markerRef.current.setLatLng([clickLat, clickLng]);
        } else {
          const clickIcon = L.icon({ iconUrl: "/map-pin.png", iconSize: [32, 40], iconAnchor: [16, 40] });
          const marker = L.marker([clickLat, clickLng], { draggable: true, icon: clickIcon });
          marker.addTo(mapInstance);
          markerRef.current = marker;
          marker.on("dragend", () => {
            const latlng = marker.getLatLng();
            setLat(latlng.lat);
            setLng(latlng.lng);
          });
        }
        setLat(clickLat);
        setLng(clickLng);
      });

      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png", {
        subdomains: ["a", "b", "c", "d"],
        maxZoom: 19,
      }).addTo(mapInstance);

      const customIcon = L.icon({
        iconUrl: "/map-pin.png",
        iconSize: [32, 40],
        iconAnchor: [16, 40],
      });

      // "You are here" dot icon — pulsing blue circle, not draggable
      const youAreHereIcon = L.divIcon({
        className: "",
        html: '<div class="you-are-here-dot"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      let pinDropped = false;

      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          if (!isActive || !miniMapRef.current) return;
          const { latitude, longitude } = position.coords;

          // Update or place the "you are here" dot
          if (youAreHereRef.current) {
            youAreHereRef.current.setLatLng([latitude, longitude]);
          } else {
            const dot = L.marker([latitude, longitude], {
              icon: youAreHereIcon,
              interactive: false,
              zIndexOffset: -1,
            });
            dot.addTo(miniMapRef.current);
            youAreHereRef.current = dot;
          }

          // On first fix: fly to location and drop the draggable pin there
          if (!pinDropped) {
            pinDropped = true;
            miniMapRef.current.flyTo([latitude, longitude], 15, { animate: true, duration: 0.8 });

            const marker = L.marker([latitude, longitude], { draggable: true, icon: customIcon });
            marker.addTo(miniMapRef.current);
            markerRef.current = marker;
            setLat(latitude);
            setLng(longitude);

            marker.on("dragend", () => {
              const latlng = marker.getLatLng();
              setLat(latlng.lat);
              setLng(latlng.lng);
            });
          }
        },
        () => {
          // Geolocation denied — drop draggable pin at Montreal center so user can still proceed
          if (!isActive || !miniMapRef.current || pinDropped) return;
          pinDropped = true;
          import("leaflet").then((leafletModule) => {
            const L2 = leafletModule.default;
            if (!miniMapRef.current) return;
            const fallbackIcon = L2.icon({
              iconUrl: "/map-pin.png",
              iconSize: [32, 40],
              iconAnchor: [16, 40],
            });
            const defaultLat = 45.5019;
            const defaultLng = -73.5674;
            const marker = L2.marker([defaultLat, defaultLng], { draggable: true, icon: fallbackIcon });
            marker.addTo(miniMapRef.current);
            markerRef.current = marker;
            setLat(defaultLat);
            setLng(defaultLng);
            marker.on("dragend", () => {
              const latlng = marker.getLatLng();
              setLat(latlng.lat);
              setLng(latlng.lng);
            });
          }).catch(() => {});
        },
        { enableHighAccuracy: true }
      );
    };

    void initMiniMap();

    return () => {
      isActive = false;
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      if (miniMapRef.current) {
        miniMapRef.current.remove();
        miniMapRef.current = null;
        markerRef.current = null;
        youAreHereRef.current = null;
      }
      void LRef; // reference kept to avoid unused-var lint
    };
  }, [step]);

  // Nominatim search debounce
  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);

    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    searchDebounceRef.current = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          q: searchQuery,
          format: "json",
          countrycodes: "ca",
          limit: "5",
          viewbox: "-74.1,45.35,-73.3,45.75",
          bounded: "1",
        });
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?${params.toString()}`,
          { headers: { "User-Agent": "Sympto/1.0" } }
        );
        if (response.ok) {
          const results = (await response.json()) as NominatimResult[];
          setSearchResults(results);
        }
      } catch {
        // Silent fail on search error
      }
    }, 400);

    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [searchQuery]);

  function handleSelectSearchResult(result: NominatimResult) {
    const resultLat = parseFloat(result.lat);
    const resultLng = parseFloat(result.lon);

    if (miniMapRef.current) {
      miniMapRef.current.flyTo([resultLat, resultLng], 15, { animate: true, duration: 0.8 });

      if (markerRef.current) {
        markerRef.current.setLatLng([resultLat, resultLng]);
      } else {
        import("leaflet").then((leafletModule) => {
          const L = leafletModule.default;
          if (!miniMapRef.current) return;
          const customIcon = L.icon({
            iconUrl: "/map-pin.png",
            iconSize: [32, 40],
            iconAnchor: [16, 40],
          });
          const marker = L.marker([resultLat, resultLng], { draggable: true, icon: customIcon });
          marker.addTo(miniMapRef.current);
          markerRef.current = marker;
          marker.on("dragend", () => {
            const latlng = marker.getLatLng();
            setLat(latlng.lat);
            setLng(latlng.lng);
          });
        }).catch(() => {});
      }
    }

    setLat(resultLat);
    setLng(resultLng);
    setSearchQuery("");
    setSearchResults([]);
  }

  async function handleSubmit() {
    if (lat === null || lng === null) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          illness_type:
            illnessType === "Other"
              ? otherIllnessText.trim() || null
              : illnessType ?? null,
          symptoms,
          severity: severity ?? null,
          duration: duration ?? null,
          lat,
          lng,
        }),
      });

      if (!response.ok) {
        setSubmitError("Something went wrong — please try again");
        setIsSubmitting(false);
        return;
      }

      const data = (await response.json()) as { recoveryCode: string };
      setRecoveryCode(data.recoveryCode);
      setStep("success");
    } catch {
      console.error("Report submission failed");
      setSubmitError("Something went wrong — please try again");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCopyCode() {
    await navigator.clipboard.writeText(recoveryCode);
    setCopying(true);
    setTimeout(() => setCopying(false), 2000);
  }

  function toggleSymptom(symptom: string) {
    setSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    );
  }

  // Progress dot logic
  // illness path: 4 logical steps (1→1, 2→2, 5→3, 6→4)
  // symptoms path: 6 logical steps (1–6 map 1:1)
  function getDotInfo(): { total: number; current: number } {
    if (step === "success") return { total: 0, current: 0 };
    if (knowsIllness === true) {
      const map: Partial<Record<Step, number>> = { 1: 1, 2: 2, 5: 3, 6: 4 };
      return { total: 4, current: map[step] ?? 1 };
    }
    // symptoms path or not yet chosen
    return { total: 6, current: step as number };
  }

  const { total: dotTotal, current: dotCurrent } = getDotInfo();

  return (
    <>
      {/* Modal overlay — click outside to close */}
      <div
        className={`fixed inset-0 z-[700] flex items-center justify-center p-4 transition-all duration-300 ${
          open ? "bg-black/40 backdrop-blur-sm" : "pointer-events-none bg-transparent"
        }`}
        onClick={onClose}
      >
        {/* Modal card */}
        <div
          className={`relative flex w-full max-w-md flex-col rounded-2xl bg-white shadow-2xl transition-all duration-300 ${
            open ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"
          }`}
          style={{ maxHeight: "85dvh", paddingBottom: "env(safe-area-inset-bottom)" }}
          onClick={(e) => e.stopPropagation()}
        >

        {/* X close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500"
          aria-label="Close"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Progress dots */}
        {step !== "success" && dotTotal > 0 && (
          <div className="flex justify-center gap-2 pb-2 pt-10">
            {Array.from({ length: dotTotal }, (_, i) => i + 1).map((n) => (
              <div
                key={n}
                className={`h-2 w-2 rounded-full ${
                  n === dotCurrent ? "bg-pink-500" : "bg-gray-200"
                }`}
              />
            ))}
          </div>
        )}

        {/* Step 1 — Know your illness? */}
        {step === 1 && (
          <div className="flex flex-1 flex-col overflow-y-auto px-4 py-4">
            <h2 className="text-lg font-semibold text-gray-900">What&apos;s going on?</h2>
            <p className="mb-6 text-sm text-gray-500">Help us track what&apos;s spreading</p>
            <div className="flex flex-col gap-3">
              <button
                className="min-h-[56px] w-full rounded-2xl border-2 border-gray-200 bg-white px-4 py-4 text-left text-base font-medium text-gray-800 active:bg-gray-50"
                onClick={() => {
                  setKnowsIllness(true);
                  setStep(2);
                }}
              >
                I know what I have
              </button>
              <button
                className="min-h-[56px] w-full rounded-2xl border-2 border-gray-200 bg-white px-4 py-4 text-left text-base font-medium text-gray-800 active:bg-gray-50"
                onClick={() => {
                  setKnowsIllness(false);
                  setStep(2);
                }}
              >
                I just have symptoms
              </button>
            </div>
          </div>
        )}

        {/* Step 2 — Illness chips (knows path) */}
        {step === 2 && knowsIllness === true && (
          <div className="flex flex-1 flex-col overflow-y-auto px-4 py-4">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">What do you have?</h2>
            <div className="grid grid-cols-2 gap-3">
              {ILLNESS_OPTIONS.map((illness) => (
                <button
                  key={illness}
                  className={`flex min-h-[64px] items-center justify-center rounded-2xl border-2 p-4 text-center text-base font-medium ${
                    illness === "Other" ? "col-span-2" : ""
                  } ${
                    illnessType === illness
                      ? "border-pink-500 bg-pink-50 text-pink-700"
                      : "border-gray-200 bg-white text-gray-800"
                  }`}
                  onClick={() => {
                    if (illness === "Other") {
                      setIllnessType("Other");
                      setOtherIllnessText("");
                      setTimeout(() => otherInputRef.current?.focus(), 50);
                    } else {
                      setIllnessType(illness);
                      setOtherIllnessText("");
                    }
                  }}
                >
                  {illness}
                </button>
              ))}
            </div>

            {/* Inline text input for "Other" */}
            {illnessType === "Other" && (
              <div className="mt-3">
                <input
                  ref={otherInputRef}
                  type="text"
                  value={otherIllnessText}
                  onChange={(e) => setOtherIllnessText(e.target.value)}
                  placeholder="What do you have?"
                  className="w-full rounded-xl border-2 border-pink-300 px-4 py-3 text-base focus:border-pink-500 focus:outline-none"
                />
              </div>
            )}

            <div className="mt-auto pt-4">
              <button
                className="w-full rounded-full bg-pink-500 py-4 text-base font-semibold text-white active:bg-pink-600 disabled:opacity-40"
                disabled={
                  illnessType === null ||
                  (illnessType === "Other" && otherIllnessText.trim().length < 2)
                }
                onClick={() => setStep(5)}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Step 2 — Grouped symptom chips (symptoms path) */}
        {step === 2 && knowsIllness === false && (
          <div className="flex flex-1 flex-col overflow-y-auto px-4 py-4">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">What are you feeling?</h2>
            <div className="flex flex-col gap-5">
              {SYMPTOM_GROUPS.map((group) => (
                <div key={group.label}>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                    {group.label}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {group.symptoms.map((symptom) => (
                      <button
                        key={symptom}
                        className={`flex min-h-[44px] items-center rounded-full border-2 px-4 py-2 text-sm font-medium ${
                          symptoms.includes(symptom)
                            ? "border-pink-500 bg-pink-100 text-pink-700"
                            : "border-gray-200 bg-white text-gray-700"
                        }`}
                        onClick={() => toggleSymptom(symptom)}
                      >
                        {symptom}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-auto pt-4">
              <button
                className="w-full rounded-full bg-pink-500 py-4 text-base font-semibold text-white active:bg-pink-600 disabled:opacity-40"
                disabled={symptoms.length === 0}
                onClick={() => setStep(3)}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Step 3 — Severity */}
        {step === 3 && (
          <div className="flex flex-1 flex-col overflow-y-auto px-4 py-4">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              How severe are your symptoms?
            </h2>
            <div className="flex flex-col gap-3">
              {SEVERITY_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  className={`w-full rounded-2xl border-2 px-5 py-5 text-left transition-colors ${
                    severity === option.value
                      ? "border-pink-500 bg-pink-50"
                      : "border-gray-200 bg-white"
                  }`}
                  onClick={() => setSeverity(option.value)}
                >
                  <p
                    className={`text-base font-semibold ${
                      severity === option.value ? "text-pink-700" : "text-gray-900"
                    }`}
                  >
                    {option.label}
                  </p>
                  <p
                    className={`text-sm ${
                      severity === option.value ? "text-pink-500" : "text-gray-500"
                    }`}
                  >
                    {option.desc}
                  </p>
                </button>
              ))}
            </div>
            <div className="mt-auto pt-4">
              <button
                className="w-full rounded-full bg-pink-500 py-4 text-base font-semibold text-white active:bg-pink-600 disabled:opacity-40"
                disabled={severity === null}
                onClick={() => setStep(4)}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Step 4 — Duration */}
        {step === 4 && (
          <div className="flex flex-1 flex-col overflow-y-auto px-4 py-4">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">When did this start?</h2>
            <div className="grid grid-cols-2 gap-3">
              {DURATION_OPTIONS.map((option) => (
                <button
                  key={option}
                  className={`flex min-h-[64px] items-center justify-center rounded-2xl border-2 p-4 text-center text-base font-medium ${
                    duration === option
                      ? "border-pink-500 bg-pink-50 text-pink-700"
                      : "border-gray-200 bg-white text-gray-800"
                  }`}
                  onClick={() => setDuration(option)}
                >
                  {option}
                </button>
              ))}
            </div>
            <div className="mt-auto pt-4">
              <button
                className="w-full rounded-full bg-pink-500 py-4 text-base font-semibold text-white active:bg-pink-600 disabled:opacity-40"
                disabled={duration === null}
                onClick={() => setStep(5)}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Step 5 — Location confirmation */}
        {step === 5 && (
          <div className="flex flex-1 flex-col overflow-y-auto px-4 py-4">
            <h2 className="text-lg font-semibold text-gray-900">Confirm your location</h2>
            <p className="mb-4 text-sm text-gray-500">
              Drag the pin to adjust. Your exact address is never stored.
            </p>

            {/* Search input */}
            <div className="relative mb-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search area or address..."
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm"
              />
              {searchResults.length > 0 && (
                <div className="absolute z-10 mt-1 w-full rounded-xl border border-gray-200 bg-white shadow-lg">
                  {searchResults.map((result) => (
                    <button
                      key={result.place_id}
                      className="w-full px-4 py-3 text-left text-sm text-gray-800 hover:bg-gray-50 first:rounded-t-xl last:rounded-b-xl"
                      onClick={() => handleSelectSearchResult(result)}
                    >
                      {result.display_name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mini-map container */}
            <div
              id="report-mini-map"
              className="relative h-48 w-full overflow-hidden rounded-xl border border-gray-200"
            />

            <div className="mt-4">
              <button
                className="w-full rounded-full bg-pink-500 py-4 text-base font-semibold text-white active:bg-pink-600 disabled:opacity-40"
                disabled={lat === null || lng === null}
                onClick={() => setStep(6)}
              >
                Use this location
              </button>
            </div>
          </div>
        )}

        {/* Step 6 — Submit */}
        {step === 6 && (
          <div className="flex flex-1 flex-col overflow-y-auto px-4 py-4">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Ready to report?</h2>

            {/* Summary card */}
            <div className="mb-4 rounded-2xl bg-gray-50 p-4 text-sm text-gray-700 space-y-1">
              {illnessType ? (
                <p>
                  <span className="font-medium">Illness:</span>{" "}
                  {illnessType === "Other" ? otherIllnessText.trim() : illnessType}
                </p>
              ) : (
                <p>
                  <span className="font-medium">Symptoms:</span>{" "}
                  {symptoms.join(", ")}
                </p>
              )}
              {severity && (
                <p>
                  <span className="font-medium">Severity:</span>{" "}
                  {severity.charAt(0).toUpperCase() + severity.slice(1)}
                </p>
              )}
              {duration && (
                <p>
                  <span className="font-medium">Started:</span> {duration}
                </p>
              )}
              <p>
                <span className="font-medium">Location:</span> confirmed
              </p>
            </div>

            {submitError && (
              <div className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {submitError}
              </div>
            )}

            <div className="mt-auto">
              <button
                className="flex w-full items-center justify-center rounded-full bg-pink-500 py-4 text-base font-semibold text-white active:bg-pink-600 disabled:opacity-40"
                disabled={isSubmitting}
                onClick={() => void handleSubmit()}
              >
                {isSubmitting ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  "Submit report"
                )}
              </button>
            </div>
          </div>
        )}

        {/* Success screen */}
        {step === "success" && (
          <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 pb-8 pt-12">
            <svg
              width="48"
              height="48"
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="mb-4"
            >
              <circle cx="24" cy="24" r="24" fill="#fce7f3" />
              <path
                d="M14 24l8 8 12-14"
                stroke="#ec4899"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <h2 className="mb-4 text-center text-xl font-bold text-gray-900">
              Report submitted!
            </h2>

            <div className="mb-3 w-full rounded-2xl bg-pink-50 px-6 py-4">
              <p className="text-center text-3xl font-mono font-bold tracking-widest text-pink-600">
                {recoveryCode}
              </p>
            </div>

            <p className="mb-6 text-center text-sm text-gray-500">
              Save this code to remove your report later
            </p>

            <button
              className="rounded-full border-2 border-pink-500 px-6 py-3 text-sm font-semibold text-pink-600"
              onClick={() => void handleCopyCode()}
            >
              {copying ? "Copied!" : "Copy code"}
            </button>
          </div>
        )}
        </div>{/* end modal card */}
      </div>{/* end overlay */}
    </>
  );
}
