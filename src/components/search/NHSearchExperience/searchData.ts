/**
 * ═════════════════════════════════════════════════════════════════════════════════
 * NARAYANA HEALTH SEARCH DATA & PREDICTIVE INTELLIGENCE CONFIG
 * ═════════════════════════════════════════════════════════════════════════════════
 *
 * DEVELOPER HANDOFF INSTRUCTIONS:
 *
 * 1. DEMO SEARCH SCENARIOS:
 *    - Scenario 1 (Cardiology):
 *      User types: 'c' → 'ch' → 'chest' → 'chest pain'
 *      Predictive completion: "I have chest pain and need a doctor"
 *      Results: Cardiologists in Bangalore + cardiac procedures & articles
 *
 *    - Scenario 2 (Orthopaedics):
 *      User types: 'k' → 'kn' → 'knee' → 'knee pain'
 *      Predictive completion: "I have knee pain and need an orthopaedic doctor"
 *      Results: Recommended Orthopaedic Doctors in Bangalore + joint care
 *
 * 2. API INTEGRATION POINT:
 *    - For live predictive completion: Replace `getPredictiveCompletion()` with a call
 *      to your autocomplete / query suggestion service.
 *    - For search results: Replace `getSearchResults()` with a call to your live
 *      healthcare search backend (OpenSearch / Elasticsearch / Pulse AI API).
 */

import { searchHealthcare, getCityId, NormalizedResults } from "@/lib/searchService";
import {
  consultationResults, practiceCity, previewMatches, previewSpecialists, requestedSpecialist,
  type ConsultationOptions,
} from "./consultationOptions";

export interface DoctorCardData {
  id: string;
  name: string;
  speciality: string;
  expertise?: string;
  hospital: string;
  experience: string;
  image: string;
  city: string;
  availableToday?: boolean;
  consultationType?: "in-person" | "video" | "both";
  isVideoConsult?: boolean;
  distanceNote?: string;
}

export interface TreatmentItemData {
  id: string;
  title: string;
  subtitle: string;
  iconType: "heart" | "activity" | "angiography" | "stethoscope" | "joint" | "xray";
  slug?: string;
}

export interface ArticleItemData {
  id: string;
  title: string;
  readTime: string;
  category: string;
  iconType: "document" | "emergency" | "article";
}

export type ProximityTier = "local" | "expanded100km" | "videoOnly";

export interface ProximityContext {
  tier: ProximityTier;
  locationName: string;
  contextMessage: string;
  nearestHubName?: string;
  distanceKm?: number;
}

export interface SearchResultsData {
  consultationOptions?: ConsultationOptions;
  categoryTitle: string;
  proximityTier: ProximityTier;
  proximityMessage: string;
  matchCountText: string;
  pulseRecommendationText: string;
  doctors: DoctorCardData[];
  totalDoctors?: number;
  relatedSpecialties: string[];
  treatments: TreatmentItemData[];
  articles: ArticleItemData[];
  status?: "success" | "empty" | "error";
  errorMessage?: string;
  didYouMean?: string;
}

export interface PredictiveState {
  /** The full suggested completion sentence */
  fullText: string;
  /** Suffix remaining after the user's typed text (for inline ghost styling) */
  suffix: string;
  /** List of alternative sentence / query predictions */
  suggestions: string[];
  /** Inferred healthcare intent */
  intent: "cardiology" | "orthopaedics" | "general";
  intentLabel: string;
  status?: "success" | "empty" | "error";
  errorMessage?: string;
}

// Direct NH Hospital Hubs (State A: Local Options Available)
export const NH_LOCAL_HUBS = [
  "Bangalore",
  "Delhi NCR",
  "Kolkata",
  "Mumbai",
  "Jaipur",
  "Ahmedabad",
  "Mysore",
  "Guwahati",
  "Shimoga",
];

/** Bangalore neighbourhoods served by Narayana Health hospitals & clinics. */
export const BANGALORE_AREAS = [
  "Bommasandra",
  "HSR Layout",
  "Electronic City",
  "Whitefield",
  "Jayanagar",
  "Sarjapur Road",
  "Harlur Road",
  "Banashankari",
  "Langford Town",
  "Indiranagar",
] as const;

export function parseLocationSelection(location: string): { city: string; area?: string } {
  const parts = location.split("·").map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return { city: parts[0], area: parts.slice(1).join(" · ") };
  }
  return { city: location.trim() || "Bangalore" };
}

/** Resolve a readable locality/area for a hospital or clinic name so Bangalore patients can judge distance immediately. */
export function resolveHospitalArea(hospitalName: string, city?: string): string {
  const h = hospitalName.toLowerCase();
  if (h.includes("hsr")) return "HSR Layout";
  if (h.includes("whitefield")) return "Whitefield";
  if (h.includes("electronic city")) return "Electronic City";
  if (h.includes("jayanagar")) return "Jayanagar";
  if (h.includes("sarjapur")) return "Sarjapur Road";
  if (h.includes("harlur")) return "Harlur Road";
  if (h.includes("banashankari")) return "Banashankari";
  if (h.includes("langford")) return "Langford Town";
  if (h.includes("indiranagar")) return "Indiranagar";
  if (h.includes("manipal county")) return "Singasandra";
  if (h.includes("chandapura")) return "Chandapura";
  if (h.includes("kanakapura")) return "Kanakapura Road";
  if (
    h.includes("health city") ||
    h.includes("cardiac sciences") ||
    h.includes("mazumdar shaw") ||
    h.includes("bommasandra")
  ) {
    return "Bommasandra";
  }
  if (city && !/^(bangalore|bengaluru)$/i.test(city.trim())) {
    return city.trim();
  }
  return "";
}

function prioritizeDoctorsByArea(doctors: DoctorCardData[], area?: string): DoctorCardData[] {
  if (!area) return doctors;
  const target = area.toLowerCase();
  return [...doctors].sort((a, b) => {
    const aArea = resolveHospitalArea(a.hospital, a.city).toLowerCase();
    const bArea = resolveHospitalArea(b.hospital, b.city).toLowerCase();
    const aMatch = aArea === target || a.hospital.toLowerCase().includes(target) ? 0 : 1;
    const bMatch = bArea === target || b.hospital.toLowerCase().includes(target) ? 0 : 1;
    return aMatch - bMatch;
  });
}

// Hub coordinates for geolocation distance calculations
export const NH_HUB_COORDINATES: Record<string, { lat: number; lon: number }> = {
  "Bangalore": { lat: 12.9716, lon: 77.5946 },
  "Delhi NCR": { lat: 28.6139, lon: 77.2090 },
  "Kolkata": { lat: 22.5726, lon: 88.3639 },
  "Mumbai": { lat: 19.0760, lon: 72.8777 },
  "Jaipur": { lat: 26.9124, lon: 75.7873 },
  "Ahmedabad": { lat: 23.0225, lon: 72.5714 },
  "Mysore": { lat: 12.2958, lon: 76.6394 },
  "Guwahati": { lat: 26.1445, lon: 91.7362 },
  "Shimoga": { lat: 13.9299, lon: 75.5681 },
};

// Approximate city centres for ranking and straight-line estimates only.
// These are neither hospital coordinates nor driving distances.
const searchCentres: Record<string, { lat: number; lon: number }> = {
  ...NH_HUB_COORDINATES, Delhi: NH_HUB_COORDINATES["Delhi NCR"],
  Pune: { lat: 18.52, lon: 73.86 }, Dharwad: { lat: 15.48, lon: 74.98 },
  Hosur: { lat: 12.74, lon: 77.83 }, Tumkur: { lat: 13.34, lon: 77.1 },
  Mandya: { lat: 12.52, lon: 76.9 }, Bhopal: { lat: 23.26, lon: 77.41 },
  Indore: { lat: 22.72, lon: 75.86 },
  Hyderabad: { lat: 17.39, lon: 78.49 }, Chennai: { lat: 13.08, lon: 80.27 },
  Goa: { lat: 15.49, lon: 73.83 }, Kochi: { lat: 9.93, lon: 76.27 },
  Patna: { lat: 25.59, lon: 85.14 }, Srinagar: { lat: 34.08, lon: 74.8 },
  Lucknow: { lat: 26.85, lon: 80.95 }, Chandigarh: { lat: 30.73, lon: 76.78 },
  Kolar: { lat: 13.14, lon: 78.13 }, Raipur: { lat: 21.23, lon: 81.63 },
  Davangere: { lat: 14.47, lon: 75.92 }, Barasat: { lat: 22.71, lon: 88.48 },
  Jamshedpur: { lat: 22.79, lon: 86.2 }, Gurugram: { lat: 28.46, lon: 77.03 },
  Howrah: { lat: 22.58, lon: 88.35 }, Katra: { lat: 32.98, lon: 74.95 },
  Jammu: { lat: 32.74, lon: 74.86 },
};

// Satellite regions within 100 km of an NH hub (State B: Expanded 100 km Search)
export const NH_EXPANDED_100KM_CITIES: Record<string, { nearestHub: string; distanceKm: number }> = {
  "Hosur": { nearestHub: "Bangalore", distanceKm: 38 },
  "Tumkur": { nearestHub: "Bangalore", distanceKm: 70 },
  "Mandya": { nearestHub: "Mysore", distanceKm: 45 },
  "Kolar": { nearestHub: "Bangalore", distanceKm: 65 },
  "Howrah": { nearestHub: "Kolkata", distanceKm: 12 },
  "Alwar": { nearestHub: "Jaipur", distanceKm: 98 },
  "Sonipat": { nearestHub: "Delhi NCR", distanceKm: 48 },
  "Faridabad": { nearestHub: "Delhi NCR", distanceKm: 32 },
  "Noida": { nearestHub: "Delhi NCR", distanceKm: 28 },
  "Gurgaon": { nearestHub: "Delhi NCR", distanceKm: 30 },
};

// Cities without a nearby NH hospital. Offer remote care and other locations.
export const NH_VIDEO_ONLY_CITIES = [
  "Pune",
  "Hyderabad",
  "Chennai",
  "Goa",
  "Patna",
  "Srinagar",
  "Kochi",
  "Indore",
  "Lucknow",
  "Chandigarh",
  "Bhopal",
];

// All selectable cities for manual selection & autocomplete
export const NH_ALL_CITIES = [
  ...new Set([...NH_LOCAL_HUBS, "Hosur", "Tumkur", "Mandya", ...NH_VIDEO_ONLY_CITIES,
    ...Object.keys(searchCentres).filter(city => city !== "Delhi")]),
];

export const NH_LOCATIONS = NH_LOCAL_HUBS;

/**
 * Calculates Haversine distance in kilometers between two geographic coordinates.
 */
export function calculateHaversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function cityDistanceKm(origin: string, destination: string): number {
  // A nearby NH hub is not a substitute for the selected city.
  const from = searchCentres[origin];
  const to = searchCentres[destination];
  return from && to ? calculateHaversineKm(from.lat, from.lon, to.lat, to.lon) : Infinity;
}

/**
 * Determines closest NH hub from geographic coordinates.
 */
export function findClosestNHHub(lat: number, lon: number, centres = NH_HUB_COORDINATES): { hub: string; distanceKm: number } {
  let closestHub = "Bangalore";
  let minDistance = Infinity;

  for (const [hub, coords] of Object.entries(centres)) {
    const dist = calculateHaversineKm(lat, lon, coords.lat, coords.lon);
    if (dist < minDistance) {
      minDistance = dist;
      closestHub = hub;
    }
  }

  return { hub: closestHub, distanceKm: minDistance };
}

// Coordinates can identify a supported search area, not an arbitrary city.
// Keep the user's current selection if the location is too far or imprecise.
export function detectSearchCity({ latitude, longitude, accuracy }: GeolocationCoordinates) {
  if (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > 10000) return null;
  const closest = findClosestNHHub(latitude, longitude, searchCentres);
  return closest.distanceKm + accuracy / 1000 <= 35 ? closest.hub : null;
}

/**
 * Computes proximity context (State A, State B, or State C) based on selected location.
 */
export function getProximityContext(location: string): ProximityContext {
  const { city: clean, area } = parseLocationSelection(location);

  // 1. Check if direct local hub (State A)
  const isDirectHub = NH_LOCAL_HUBS.some(
    (hub) => hub.toLowerCase() === clean.toLowerCase()
  );
  if (isDirectHub || (getCityId(clean) !== null && !NH_EXPANDED_100KM_CITIES[clean])) {
    const label = area ? `${area}, ${clean}` : clean;
    return {
      tier: "local",
      locationName: label,
      contextMessage: `Showing care near ${label}`,
    };
  }

  // 2. Check if satellite city within 100 km (State B)
  const expandedMatch = Object.entries(NH_EXPANDED_100KM_CITIES).find(
    ([city]) => city.toLowerCase() === clean.toLowerCase()
  );
  if (expandedMatch) {
    return {
      tier: "expanded100km",
      locationName: clean,
      nearestHubName: expandedMatch[1].nearestHub,
      distanceKm: expandedMatch[1].distanceKm,
      contextMessage: "No nearby availability · Showing options within 100 km",
    };
  }

  // Handle explicit "within 100km" indicator
  if (clean.toLowerCase().includes("100 km") || clean.toLowerCase().includes("within 100")) {
    return {
      tier: "expanded100km",
      locationName: clean,
      contextMessage: "No nearby availability · Showing options within 100 km",
    };
  }

  // Remote search. Actual consultation options depend on the matching doctors.
  return {
    tier: "videoOnly",
    locationName: clean,
    contextMessage: `Looking for video consultations and in-person care outside ${clean}`,
  };
}

/**
 * Helper to compute the exact inline suffix remaining after typedText,
 * cleanly handling spaces so no double-spaces or alignment jumps occur.
 */
function computePredictionSuffix(targetPhrase: string, rawTyped: string): string {
  const lowerTarget = targetPhrase.toLowerCase();
  const lowerRaw = rawTyped.toLowerCase();

  if (lowerTarget.startsWith(lowerRaw)) {
    return targetPhrase.slice(rawTyped.length);
  }

  const clean = rawTyped.trim().toLowerCase();
  if (lowerTarget.startsWith(clean)) {
    let rem = targetPhrase.slice(clean.length);
    if (rawTyped.endsWith(" ") && rem.startsWith(" ")) {
      rem = rem.slice(1);
    }
    return rem;
  }

  return "";
}

/**
 * Live predictive sentence completion logic (Scenario A: Cardiology & Scenario B: Orthopaedics).
 * Completes the user's sentence/thought instead of asking a question.
 *
 * Visual format:
 * typedText + suffix = fullText
 * e.g. "c" + "ardiologist near me" => "cardiologist near me"
 *      "chest" + " pain and I need a doctor" => "chest pain and I need a doctor"
 *      "k" + "nee pain" => "knee pain"
 *      "knee" + " pain — find an orthopaedic doctor" => "knee pain — find an orthopaedic doctor"
 */
export function getPredictiveCompletion(typedText: string): PredictiveState | null {
  const clean = typedText.trim().toLowerCase();
  if (!clean) return null;

  // ── SCENARIO A: CARDIOLOGY ('c' -> 'ch' -> 'chest' -> 'chest pain' -> 'cardio' -> 'cardiologist near me') ──
  const cardiologySuggestions = [
    "cardiologist near me",
    "chest pain and need a doctor",
    "cardiology consultation in Bangalore",
    "chest pain specialist near me",
  ];

  // ── SIMULATION TRIGGERS: XY (Empty State) & XZ (Error State) ──
  if (clean === "xy" || clean.startsWith("xy")) {
    return {
      fullText: "",
      suffix: "",
      suggestions: [],
      intent: "general",
      intentLabel: "Empty State Simulation",
      status: "empty",
    };
  }

  if (clean === "xz" || clean.startsWith("xz")) {
    return {
      fullText: "",
      suffix: "",
      suggestions: [],
      intent: "general",
      intentLabel: "Connection Error Simulation",
      status: "error",
      errorMessage: "Unable to connect to live suggestion service",
    };
  }

  if (clean === "c") {
    const target = "cardiologist near me";
    return {
      fullText: target,
      suffix: computePredictionSuffix(target, typedText),
      suggestions: cardiologySuggestions,
      intent: "cardiology",
      intentLabel: "Cardiology",
    };
  }

  if (clean === "ch") {
    const target = "chest pain and need a doctor";
    return {
      fullText: target,
      suffix: computePredictionSuffix(target, typedText),
      suggestions: cardiologySuggestions,
      intent: "cardiology",
      intentLabel: "Cardiology",
    };
  }

  if (clean === "chest") {
    const target = "chest pain and I need a doctor";
    return {
      fullText: target,
      suffix: computePredictionSuffix(target, typedText),
      suggestions: cardiologySuggestions,
      intent: "cardiology",
      intentLabel: "Cardiology",
    };
  }

  if (clean === "chest pain" || clean.startsWith("chest p")) {
    const target = "chest pain and need a cardiologist";
    return {
      fullText: target,
      suffix: computePredictionSuffix(target, typedText),
      suggestions: cardiologySuggestions,
      intent: "cardiology",
      intentLabel: "Cardiology",
    };
  }

  if (clean.startsWith("i have chest") || clean.startsWith("i need a cardio") || clean.includes("chest pain and need a doctor")) {
    const target = "I have chest pain and need a doctor";
    return {
      fullText: target,
      suffix: computePredictionSuffix(target, typedText),
      suggestions: cardiologySuggestions,
      intent: "cardiology",
      intentLabel: "Cardiology",
    };
  }

  if (clean.startsWith("cardio") || clean.startsWith("heart")) {
    const target = "cardiologist near me";
    return {
      fullText: target,
      suffix: computePredictionSuffix(target, typedText),
      suggestions: cardiologySuggestions,
      intent: "cardiology",
      intentLabel: "Cardiology",
    };
  }

  // ── SCENARIO B: ORTHOPAEDICS ('k' -> 'kn' -> 'knee' -> 'knee pain') ──
  if (clean === "k") {
    const target = "knee pain";
    return {
      fullText: target,
      suffix: computePredictionSuffix(target, typedText),
      suggestions: [
        "knee pain — find an orthopaedic doctor",
        "knee specialist near me",
      ],
      intent: "orthopaedics",
      intentLabel: "Orthopaedics",
    };
  }

  if (clean === "kn") {
    const target = "knee pain and need a specialist";
    return {
      fullText: target,
      suffix: computePredictionSuffix(target, typedText),
      suggestions: [
        "knee pain — find an orthopaedic doctor",
        "knee replacement consultation",
      ],
      intent: "orthopaedics",
      intentLabel: "Orthopaedics",
    };
  }

  if (clean === "knee") {
    const target = "knee pain — find an orthopaedic doctor";
    return {
      fullText: target,
      suffix: computePredictionSuffix(target, typedText),
      suggestions: [
        "I have knee pain and need an orthopaedic doctor",
        "knee doctor near me",
      ],
      intent: "orthopaedics",
      intentLabel: "Orthopaedics",
    };
  }

  if (clean === "knee pain" || clean.startsWith("knee p")) {
    const target = "I have knee pain and need an orthopaedic doctor";
    return {
      fullText: target,
      suffix: computePredictionSuffix(target, typedText),
      suggestions: [
        "knee pain — find an orthopaedic doctor",
        "knee replacement surgeon in Bangalore",
      ],
      intent: "orthopaedics",
      intentLabel: "Orthopaedics",
    };
  }

  if (clean.startsWith("i have knee") || clean.startsWith("i need an ortho") || clean.includes("knee pain and need an orthopaedic")) {
    const target = "I have knee pain and need an orthopaedic doctor";
    return {
      fullText: target,
      suffix: computePredictionSuffix(target, typedText),
      suggestions: [
        "knee pain — find an orthopaedic doctor",
        "orthopaedic consultation in Bangalore",
      ],
      intent: "orthopaedics",
      intentLabel: "Orthopaedics",
    };
  }

  if (clean.startsWith("ortho") || clean.startsWith("joint") || clean.startsWith("bone")) {
    const target = "orthopaedic doctor for knee and joint pain";
    return {
      fullText: target,
      suffix: computePredictionSuffix(target, typedText),
      suggestions: [
        "I have knee pain and need an orthopaedic doctor",
        "joint replacement surgeon near me",
      ],
      intent: "orthopaedics",
      intentLabel: "Orthopaedics",
    };
  }

  // ── GENERAL FALLBACK PREDICTION ──
  return {
    fullText: `${typedText} specialist consultation near you`,
    suffix: " specialist consultation near you",
    suggestions: [
      `${typedText} doctor in Bangalore`,
    ],
    intent: "general",
    intentLabel: "Clinical Care",
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESULTS DATASETS FOR BOTH DEMO SCENARIOS
// ═══════════════════════════════════════════════════════════════════════════════

export const SEMANTIC_C_RESULTS: SearchResultsData = {
  categoryTitle: "RECOMMENDED DOCTORS",
  proximityTier: "local",
  proximityMessage: "Showing care near Bangalore",
  matchCountText: "Showing care near Bangalore",
  pulseRecommendationText: "Want a more personalised recommendation?",
  totalDoctors: 16,
  doctors: [
    {
      id: "doc-chythanya",
      name: "Dr. Chythanya D C",
      speciality: "Endocrinology, Diabetes & Metabol...",
      hospital: "Narayana Multispeciality Hospital, Mysore",
      experience: "20 yrs of experience",
      image: "/assets/doctor_3.png",
      city: "Mysore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-umesha",
      name: "Dr. Umesha C",
      speciality: "Orthopaedic Surgery",
      hospital: "Narayana Multispeciality Hospital, Mysore",
      experience: "16 yrs of experience",
      image: "/doctors/doc_devi_shetty.jpg",
      city: "Mysore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-deepak-kittur",
      name: "Dr. Deepak Kittur C",
      speciality: "Surgical Oncology",
      hospital: "Sahyadri Narayana Multispeciality...",
      experience: "23 yrs of experience",
      image: "/assets/hero_doctor.png",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-rashmi-hanchinal",
      name: "Dr. Rashmi C Hanchinal",
      speciality: "Obstetrics & Gynaecology",
      hospital: "Sahyadri Narayana Multispeciality...",
      experience: "12 yrs of experience",
      image: "/doctors/doc_ananya.jpg",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-shashidhar-c",
      name: "Dr. Shashidhar S C",
      speciality: "Cardiac Surgery & Interventions",
      hospital: "Narayana Health City, Bangalore",
      experience: "21 yrs of experience",
      image: "/assets/doctor_1.png",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-kavitha-c",
      name: "Dr. Kavitha Chivukula C",
      speciality: "Pediatric Cardiology",
      hospital: "Narayana Multispeciality Hospital",
      experience: "16 yrs of experience",
      image: "/assets/doctor_2.png",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-sanjay-c",
      name: "Dr. Sanjay Mehrotra C",
      speciality: "Director & Senior Cardiologist",
      hospital: "Narayana Institute of Cardiac Sciences",
      experience: "26 yrs of experience",
      image: "/doctors/doc_vivek.jpg",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-colin-c",
      name: "Dr. Colin John C",
      speciality: "Adult & Pediatric Cardiac Surgery",
      hospital: "Mazumdar Shaw Medical Center",
      experience: "28 yrs of experience",
      image: "/doctors/doc_bagirath.jpg",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
  ],
  treatments: [
    {
      id: "t-ent-1",
      title: "Hearing aids and cochlear implants",
      subtitle: "E.N.T Procedure",
      iconType: "activity",
    },
    {
      id: "t-cardio-vsd",
      title: "Surgical Closure of Ventricular Sept...",
      subtitle: "Cardiology Procedure",
      iconType: "heart",
    },
    {
      id: "t-cardio-avsd",
      title: "AVSD (AV Canal) Repair",
      subtitle: "Cardiology Procedure",
      iconType: "heart",
    },
    {
      id: "t-cardio-bex",
      title: "Bex–Nikaidoh Procedure",
      subtitle: "Cardiology Procedure",
      iconType: "activity",
    },
  ],
  articles: [
    {
      id: "a-ligament",
      title: "Round Ligament Pain: What Does It ...",
      readTime: "5 min read",
      category: "Obstetrics & Gynaecology",
      iconType: "document",
    },
    {
      id: "a-rare-diseases",
      title: "Rare Diseases: Rare But Not Invisible",
      readTime: "6 min read",
      category: "Cardiology",
      iconType: "emergency",
    },
  ],
  relatedSpecialties: [
    "Acute Care Medicine & Anaesthesiology",
    "Cardiac Sciences",
    "Clinical Support Services",
    "Endocrinology, Diabetes & Metabolic Medicine",
  ],
};

export const CARDIOLOGY_RESULTS: SearchResultsData = {
  categoryTitle: "Recommended doctors",
  proximityTier: "local",
  proximityMessage: "Showing care near Bangalore",
  matchCountText: "Showing care near Bangalore",
  pulseRecommendationText: "Personalise recommendation",
  totalDoctors: 24,
  doctors: [
    {
      id: "doc-devi-shetty",
      name: "Dr. Devi Prasad Shetty",
      speciality: "Cardiologist",
      hospital: "Narayana Health City",
      experience: "35+ years experience",
      image: "/doctors/doc_devi_shetty.jpg",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-bagirath",
      name: "Dr. Bagirath Raghuraman",
      speciality: "Cardiologist",
      hospital: "Narayana Health City",
      experience: "22 years experience",
      image: "/doctors/doc_bagirath.jpg",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-ananya",
      name: "Dr. Ananya Rao",
      speciality: "Cardiologist",
      hospital: "Narayana Multispeciality Hospital, HSR Bangalore",
      experience: "14 years experience",
      image: "/doctors/doc_ananya.jpg",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-vivek",
      name: "Dr. Vivek Menon",
      speciality: "Interventional Cardiologist",
      hospital: "Mazumdar Shaw Medical Center",
      experience: "18 years experience",
      image: "/doctors/doc_vivek.jpg",
      city: "Bangalore",
      availableToday: true,
      consultationType: "in-person",
    },
    {
      id: "doc-shashidhar",
      name: "Dr. Shashidhar S.",
      speciality: "Cardiac Surgeon",
      hospital: "Narayana Health City",
      experience: "21 years experience",
      image: "/assets/doctor_1.png",
      city: "Bangalore",
      availableToday: true,
      consultationType: "in-person",
    },
    {
      id: "doc-kavitha",
      name: "Dr. Kavitha Chivukula",
      speciality: "Pediatric Cardiologist",
      hospital: "Narayana Multispeciality Hospital, Whitefield",
      experience: "16 years experience",
      image: "/assets/doctor_2.png",
      city: "Bangalore",
      availableToday: true,
      consultationType: "video",
      isVideoConsult: true,
    },
    {
      id: "doc-sanjay",
      name: "Dr. Sanjay Mehrotra",
      speciality: "Director & Senior Cardiologist",
      hospital: "Narayana Institute of Cardiac Sciences",
      experience: "26 years experience",
      image: "/assets/doctor_3.png",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-colin",
      name: "Dr. Colin John",
      speciality: "Adult & Pediatric Cardiac Surgery",
      hospital: "Mazumdar Shaw Medical Center",
      experience: "28 years experience",
      image: "/assets/hero_doctor.png",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
  ],
  relatedSpecialties: [
    "Cardiology",
    "Cardiac consultation",
    "ECG",
    "Chest pain clinic",
    "Preventive heart check",
  ],
  treatments: [
    {
      id: "t-1",
      title: "Cardiac consultation",
      subtitle: "Specialist assessment",
      iconType: "heart",
      slug: "cardiac-consultation",
    },
    {
      id: "t-2",
      title: "ECG · Electrocardiogram",
      subtitle: "Heart rhythm test",
      iconType: "activity",
      slug: "ecg-electrocardiogram",
    },
    {
      id: "t-3",
      title: "Coronary angiography",
      subtitle: "Diagnostic procedure",
      iconType: "angiography",
      slug: "coronary-angiography",
    },
    {
      id: "t-4",
      title: "Echocardiography (ECHO)",
      subtitle: "Heart ultrasound & imaging",
      iconType: "activity",
      slug: "echocardiography",
    },
  ],
  articles: [
    {
      id: "a-1",
      title: "Understanding Chest Pain",
      readTime: "7 min read",
      category: "Cardiac health",
      iconType: "document",
    },
    {
      id: "a-2",
      title: "When is chest pain an emergency?",
      readTime: "5 min read",
      category: "Emergency care",
      iconType: "emergency",
    },
    {
      id: "a-3",
      title: "Chest pain: causes and diagnosis",
      readTime: "6 min read",
      category: "Cardiology",
      iconType: "article",
    },
    {
      id: "a-4",
      title: "Cardiac rehabilitation: roadmap to recovery",
      readTime: "5 min read",
      category: "Rehabilitation",
      iconType: "article",
    },
  ],
};

export const NEUROLOGY_RESULTS: SearchResultsData = {
  categoryTitle: "Recommended neurology & headache specialists",
  proximityTier: "local",
  proximityMessage: "Showing care near Bangalore",
  matchCountText: "Showing care near Bangalore",
  pulseRecommendationText: "Personalise recommendation",
  totalDoctors: 14,
  doctors: [
    {
      id: "doc-neuro-vikram",
      name: "Dr. Vikram Huded",
      speciality: "Head of Interventional Neurology",
      hospital: "Mazumdar Shaw Medical Center",
      experience: "21 years experience",
      image: "/doctors/doc_vivek.jpg",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-neuro-shobha",
      name: "Dr. Shobha N.",
      speciality: "Senior Consultant Neurologist",
      hospital: "Narayana Multispeciality Hospital, HSR Bangalore",
      experience: "17 years experience",
      image: "/doctors/doc_ananya.jpg",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-neuro-arjun",
      name: "Dr. Arjun Srivatsa",
      speciality: "Neurology & Headache Specialist",
      hospital: "Narayana Clinic, Jayanagar",
      experience: "15 years experience",
      image: "/assets/doctor_1.png",
      city: "Bangalore",
      availableToday: true,
      consultationType: "in-person",
    },
    {
      id: "doc-neuro-meera",
      name: "Dr. Meera Deshpande",
      speciality: "Internal Medicine & Migraine Care",
      hospital: "Narayana Multispeciality Hospital, Whitefield",
      experience: "13 years experience",
      image: "/assets/doctor_2.png",
      city: "Bangalore",
      availableToday: true,
      consultationType: "video",
      isVideoConsult: true,
    },
  ],
  relatedSpecialties: [
    "Neurology",
    "General Medicine",
    "Migraine & Headache Clinic",
    "ENT",
    "Ophthalmology",
    "Sleep Medicine",
  ],
  treatments: [
    {
      id: "t-neuro-1",
      title: "Neurology & headache consultation",
      subtitle: "Root-cause migraine & tension assessment",
      iconType: "stethoscope",
      slug: "neurology-consultation",
    },
    {
      id: "t-neuro-2",
      title: "3T Brain MRI & CT scan",
      subtitle: "High-precision neurological imaging",
      iconType: "xray",
      slug: "brain-mri-imaging",
    },
    {
      id: "t-neuro-3",
      title: "EEG · Electroencephalogram",
      subtitle: "Brain electrical activity test",
      iconType: "activity",
      slug: "eeg-test",
    },
    {
      id: "t-neuro-4",
      title: "Preventive migraine care plan",
      subtitle: "Targeted therapy & trigger management",
      iconType: "stethoscope",
      slug: "migraine-management",
    },
  ],
  articles: [
    {
      id: "a-neuro-1",
      title: "Tension headache vs migraine: how to tell",
      readTime: "5 min read",
      category: "Neurology",
      iconType: "document",
    },
    {
      id: "a-neuro-2",
      title: "When is a sudden headache an emergency?",
      readTime: "4 min read",
      category: "Emergency care",
      iconType: "emergency",
    },
    {
      id: "a-neuro-3",
      title: "Common migraine triggers and daily relief",
      readTime: "6 min read",
      category: "Headache care",
      iconType: "article",
    },
    {
      id: "a-neuro-4",
      title: "Managing chronic headaches with specialist care",
      readTime: "5 min read",
      category: "Patient guide",
      iconType: "article",
    },
  ],
};

export const ORTHOPAEDICS_RESULTS: SearchResultsData = {
  categoryTitle: "Recommended orthopaedic doctors",
  proximityTier: "local",
  proximityMessage: "Showing care near Bangalore",
  matchCountText: "Showing care near Bangalore",
  pulseRecommendationText: "Personalise recommendation",
  totalDoctors: 18,
  doctors: [
    {
      id: "doc-prakash",
      name: "Dr. Prakash Gupta",
      speciality: "Orthopaedic Surgeon",
      hospital: "Narayana Multispeciality Hospital",
      experience: "16 years experience",
      image: "/assets/doctor_1.png",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-rohan",
      name: "Dr. Rohan Varma",
      speciality: "Sports Medicine Specialist",
      hospital: "Narayana Health City",
      experience: "13 years experience",
      image: "/doctors/doc_vivek.jpg",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-sanjay",
      name: "Dr. Sanjay Rao",
      speciality: "Robotic Joint Specialist",
      hospital: "Narayana Health City",
      experience: "22+ years experience",
      image: "/assets/doctor_3.png",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-meera",
      name: "Dr. Meera Nambiar",
      speciality: "Orthopaedic Consultant",
      hospital: "Narayana Multispeciality Hospital",
      experience: "11 years experience",
      image: "/assets/doctor_2.png",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-sridhar",
      name: "Dr. M. K. Sridhar",
      speciality: "Senior Joint Replacement Surgeon",
      hospital: "Narayana Health City",
      experience: "24 years experience",
      image: "/doctors/doc_bagirath.jpg",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-balaji",
      name: "Dr. R. Balaji",
      speciality: "Spine & Orthopaedic Specialist",
      hospital: "Mazumdar Shaw Medical Center",
      experience: "19 years experience",
      image: "/doctors/doc_devi_shetty.jpg",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-sneha",
      name: "Dr. Sneha Hegde",
      speciality: "Knee & Shoulder Specialist",
      hospital: "Narayana Multispeciality Hospital",
      experience: "15 years experience",
      image: "/doctors/doc_ananya.jpg",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
    {
      id: "doc-rajesh",
      name: "Dr. Rajesh Kumar",
      speciality: "Trauma & Reconstructive Surgeon",
      hospital: "Narayana Health City",
      experience: "18 years experience",
      image: "/assets/hero_doctor.png",
      city: "Bangalore",
      availableToday: true,
      consultationType: "both",
    },
  ],
  relatedSpecialties: [
    "Orthopaedics",
    "Joint Replacement",
    "Knee Arthroscopy",
    "Knee Clinic",
    "Sports Medicine",
    "Physiotherapy & Rehab",
  ],
  treatments: [
    {
      id: "t-ortho-1",
      title: "Orthopaedic consultation",
      subtitle: "Specialist joint & bone assessment",
      iconType: "joint",
      slug: "knee-replacement-surgery",
    },
    {
      id: "t-ortho-2",
      title: "Knee pain assessment",
      subtitle: "Comprehensive clinical evaluation",
      iconType: "stethoscope",
      slug: "knee-arthroscopy",
    },
    {
      id: "t-ortho-3",
      title: "Knee replacement surgery",
      subtitle: "Advanced robotic-assisted procedure",
      iconType: "joint",
      slug: "knee-replacement-surgery",
    },
    {
      id: "t-ortho-4",
      title: "Digital X-ray & Knee MRI",
      subtitle: "High resolution joint imaging",
      iconType: "xray",
      slug: "knee-mri-imaging",
    },
  ],
  articles: [
    {
      id: "a-ortho-1",
      title: "Understanding knee pain: causes & home care",
      readTime: "6 min read",
      category: "Joint health",
      iconType: "document",
    },
    {
      id: "a-ortho-2",
      title: "When to see an orthopaedic doctor for knee pain",
      readTime: "5 min read",
      category: "Orthopaedics",
      iconType: "emergency",
    },
    {
      id: "a-ortho-3",
      title: "Robotic knee replacement: modern surgical recovery",
      readTime: "8 min read",
      category: "Joint Care",
      iconType: "article",
    },
    {
      id: "a-ortho-4",
      title: "Physiotherapy & rehabilitation for joint mobility",
      readTime: "5 min read",
      category: "Rehabilitation",
      iconType: "article",
    },
  ],
};

/**
 * Maps normalized live healthcare API search results to the SearchResultsData format.
 */
export function mapApiResultsToSearchData(
  apiResults: NormalizedResults,
  query: string,
  location: string = "Bangalore"
): SearchResultsData {
  const proximity = getProximityContext(location);
  const cleanQ = query.trim().toLowerCase();
  const related = /ortho|knee|joint|bone/.test(cleanQ) ? ORTHOPAEDICS_RESULTS
    : /cardi|heart|chest|angio|ecg|bypass/.test(cleanQ) ? CARDIOLOGY_RESULTS : undefined;

  // 1. Category Title:
  let categoryTitle = "Recommended doctors";
  if (apiResults.specialities.length > 0) {
    categoryTitle = `Recommended ${apiResults.specialities[0].name} doctors`;
  } else if (apiResults.doctors.length > 0 && apiResults.doctors[0].speciality) {
    categoryTitle = `Recommended ${apiResults.doctors[0].speciality} doctors`;
  } else if (query.trim()) {
    categoryTitle = `Recommended doctors for "${query.trim()}"`;
  }

  // 2. Map Doctors:
  const rawDocs = apiResults.doctors;
  const mappedDocs: DoctorCardData[] = rawDocs.map((doc) => {
    // Specific well-known doctor images
    let docImg = doc.photo;
    if (doc.name.toLowerCase().includes("devi prasad shetty")) {
      docImg = "/doctors/doc_devi_shetty.jpg";
    } else if (doc.name.toLowerCase().includes("bagirath")) {
      docImg = "/doctors/doc_bagirath.jpg";
    }

    // The search API does not provide years of experience.
    let exp = "";
    if (doc.name.toLowerCase().includes("devi prasad shetty")) {
      exp = "35+ years experience";
    } else if (doc.name.toLowerCase().includes("bagirath")) {
      exp = "22 years experience";
    }

    const inPerson = doc.apptEnabled || doc.walkinEnabled;
    const consultType = doc.vcEnabled ? (inPerson ? "both" : "video") : inPerson ? "in-person" : undefined;
    // A city-scoped video search can still return doctors elsewhere.
    // Only use the selected area as a fallback for a physical practice.
    const city = practiceCity(doc.hospital) ||
      (inPerson && proximity.tier !== "videoOnly" ? proximity.nearestHubName ?? location : "");
    let hospital = doc.hospital || (city ? `Narayana Health, ${city}` : "");
    if (inPerson && proximity.tier === "expanded100km") {
      hospital = `${hospital} (${proximity.distanceKm || 38} km)`;
    }

    return {
      id: `doc-${doc.id}`,
      name: doc.name,
      speciality: doc.speciality || (apiResults.specialities[0]?.name ?? "Specialist"),
      hospital,
      experience: exp,
      image: docImg,
      city,
      consultationType: consultType,
      isVideoConsult: consultType === "video",
      distanceNote: inPerson && proximity.tier === "expanded100km" ? `${proximity.distanceKm || 38} km away` : undefined,
    };
  });

  // 3. Map Treatments & Procedures (Show 4 items):
  let mappedTreatments: TreatmentItemData[] = [];
  const combinedTreatments = [...apiResults.procedures, ...apiResults.treatments];
  if (combinedTreatments.length > 0) {
    mappedTreatments = combinedTreatments.slice(0, 4).map((item, idx) => {
      let iconType: TreatmentItemData["iconType"] = "stethoscope";
      const nameL = item.name.toLowerCase();
      if (nameL.includes("heart") || nameL.includes("cardiac") || nameL.includes("ecg") || nameL.includes("bypass")) {
        iconType = "heart";
      } else if (nameL.includes("angio") || nameL.includes("stent") || nameL.includes("vessel")) {
        iconType = "angiography";
      } else if (nameL.includes("knee") || nameL.includes("joint") || nameL.includes("bone") || nameL.includes("arthro")) {
        iconType = "joint";
      } else if (nameL.includes("xray") || nameL.includes("mri") || nameL.includes("scan") || nameL.includes("ct")) {
        iconType = "xray";
      } else if (idx % 2 === 1) {
        iconType = "activity";
      }

      return {
        id: `t-api-${item.id}`,
        title: item.name,
        subtitle: item.speciality ? `${item.speciality} Procedure` : "Specialist assessment & care",
        iconType,
        slug: (item as { slug?: string }).slug || item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      };
    });
  } else {
    mappedTreatments = related?.treatments.slice(0, 4) ?? [];
  }

  // 4. Map Articles & Blogs (Show 4 items):
  let mappedArticles: ArticleItemData[] = [];
  if (apiResults.blogs.length > 0) {
    mappedArticles = apiResults.blogs.slice(0, 4).map((blog, idx) => {
      let iconType: ArticleItemData["iconType"] = "document";
      if (idx === 1) iconType = "emergency";
      else if (idx === 2) iconType = "article";

      return {
        id: `a-api-${blog.id}`,
        title: blog.name,
        readTime: `${5 + (idx % 3)} min read`,
        category: blog.speciality || "Clinical Advisory",
        iconType,
      };
    });
  } else {
    mappedArticles = related?.articles.slice(0, 4) ?? [];
  }

  // 5. Related Specialties (Show up to 8 items for up to 3 clean rows):
  const specSet = new Set<string>();
  apiResults.specialities.forEach((s) => specSet.add(s.name));
  apiResults.subSpecialities.forEach((s) => specSet.add(s.name));
  if (specSet.size === 0) {
    related?.relatedSpecialties.forEach((s) => specSet.add(s));
  }

  return {
    categoryTitle,
    proximityTier: proximity.tier,
    proximityMessage: proximity.contextMessage,
    matchCountText: proximity.contextMessage,
    pulseRecommendationText: "Personalise recommendation",
    doctors: mappedDocs,
    totalDoctors: mappedDocs.length,
    relatedSpecialties: Array.from(specSet).slice(0, 8),
    treatments: mappedTreatments,
    articles: mappedArticles,
  };
}

/** A nationwide search may only include a few doctors from each practice.
 * Selecting a city lets us check its directory without mixing in demo data. */
export async function getCityVisitDoctors(query: string, city: string, known: DoctorCardData[]) {
  const cityId = getCityId(city);
  if (cityId === null) return known;
  const specialist = requestedSpecialist(query);
  const response = await searchHealthcare(query, cityId);
  const scoped = mapApiResultsToSearchData(response, query, city);
  const visits = new Map(known.map(doctor => [doctor.id, doctor]));
  for (const doctor of scoped.doctors) {
    if (getCityId(doctor.city) !== cityId || (specialist && !specialist.matches(doctor.speciality))) continue;
    if (doctor.consultationType === "both" || doctor.consultationType === "in-person") {
      visits.set(doctor.id, doctor);
    }
  }
  return [...visits.values()];
}

/** Query the live directory first and use the sample directory only on failure. */
export async function getSearchResults(
  query: string,
  location: string = "Bangalore"
): Promise<SearchResultsData> {
  const clean = query.toLowerCase().trim();
  const proximity = getProximityContext(location);

  // ── SIMULATION TRIGGER 1: XZ (Connection / API Error Stage) ──
  if (clean === "xz" || clean.startsWith("xz")) {
    return {
      categoryTitle: "Search Service Unavailable",
      proximityTier: proximity.tier,
      proximityMessage: "Unable to retrieve doctor schedules",
      matchCountText: "0 matching doctors",
      pulseRecommendationText: "Service temporarily unavailable",
      doctors: [],
      totalDoctors: 0,
      relatedSpecialties: ["Cardiology", "Orthopaedics", "Neurology", "General Medicine"],
      treatments: [],
      articles: [],
      status: "error",
      errorMessage: "We're experiencing a temporary connection issue while searching our directory. Please try again or reach our 24/7 care desk.",
    };
  }

  // ── SIMULATION TRIGGER 2: XY (Semantic Empty State / Zero Results) ──
  if (clean === "xy" || clean.startsWith("xy")) {
    return {
      categoryTitle: `No matches found for "${query}"`,
      proximityTier: proximity.tier,
      proximityMessage: `No doctors found near ${location}`,
      matchCountText: "0 matching results",
      pulseRecommendationText: "Describe your symptoms to Pulse AI",
      doctors: [],
      totalDoctors: 0,
      relatedSpecialties: ["Cardiology", "Orthopaedics", "Neurology", "Pediatrics", "Oncology", "Gastroenterology"],
      treatments: [],
      articles: [],
      status: "empty",
    };
  }

  // ── SIMULATION TRIGGERS FOR DOCTOR COUNT (1, 2, 3) ──
  if (clean === "1" || clean.startsWith("1 doctor")) {
    return {
      ...SEMANTIC_C_RESULTS,
      categoryTitle: "Recommended doctor",
      proximityTier: proximity.tier,
      proximityMessage: proximity.contextMessage,
      matchCountText: "1 doctor available",
      status: "success",
      totalDoctors: 1,
      doctors: [SEMANTIC_C_RESULTS.doctors[0]],
    };
  }

  if (clean === "2" || clean.startsWith("2 doctor")) {
    return {
      ...SEMANTIC_C_RESULTS,
      categoryTitle: "Recommended doctors",
      proximityTier: proximity.tier,
      proximityMessage: proximity.contextMessage,
      matchCountText: "2 doctors available",
      status: "success",
      totalDoctors: 2,
      doctors: SEMANTIC_C_RESULTS.doctors.slice(0, 2),
    };
  }

  if (clean === "3" || clean.startsWith("3 doctor")) {
    return {
      ...SEMANTIC_C_RESULTS,
      categoryTitle: "Recommended doctors",
      proximityTier: proximity.tier,
      proximityMessage: proximity.contextMessage,
      matchCountText: "3 doctors available",
      status: "success",
      totalDoctors: 3,
      doctors: SEMANTIC_C_RESULTS.doctors.slice(0, 3),
    };
  }

  const { city: parsedCity, area: selectedArea } = parseLocationSelection(location);
  const specialist = requestedSpecialist(query);
  const distance = (name: string) => cityDistanceKm(parsedCity, name);
  // Cities without a directory ID already receive the nationwide response.
  // For a supported city, broaden only if this specialty has no local visits.
  try {
    const cityId = getCityId(proximity.nearestHubName ?? parsedCity);
    const apiResults = await searchHealthcare(query, cityId);
    const mapped = mapApiResultsToSearchData(apiResults, query, parsedCity);
    const matches = (doctor: DoctorCardData) => !specialist || specialist.matches(doctor.speciality);
    const local = mapped.doctors.filter(doctor => doctor.consultationType && matches(doctor) &&
      cityId !== null && getCityId(doctor.city) === cityId);
    if (proximity.tier !== "videoOnly" && local.some(doc => doc.consultationType !== "video")) {
      const ordered = prioritizeDoctorsByArea(local, selectedArea);
      return { ...mapped, doctors: ordered, totalDoctors: ordered.length, status: "success" };
    }

    let nationwide = mapped;
    if (cityId !== null) {
      const wider = await searchHealthcare(query, null);
      // An unscoped result must supply its own practice city.
      nationwide = mapApiResultsToSearchData(wider, query, "");
    }
    const candidates = nationwide.doctors.filter(matches);
    if (cityId !== null) candidates.push(...mapped.doctors.filter(matches));
    return consultationResults(nationwide, query, parsedCity, candidates, distance, false);
  } catch (err) {
    console.warn("Live search API returned error, gracefully falling back to simulation data:", err);
  }

  // 2. Curated Simulation Fallback
  if (clean === "c" || clean === "ch" || clean.includes("chythanya") || clean.includes("umesha") || clean.includes("hanchinal")) {
    if (proximity.tier === "videoOnly") {
      return consultationResults({ ...SEMANTIC_C_RESULTS, proximityTier: proximity.tier },
        query, location, SEMANTIC_C_RESULTS.doctors, distance, true);
    }
    return {
      ...SEMANTIC_C_RESULTS,
      proximityTier: proximity.tier,
      proximityMessage: proximity.contextMessage,
      matchCountText: proximity.contextMessage,
      status: "success",
      doctors: SEMANTIC_C_RESULTS.doctors.map(doc => ({ ...doc, city: location })),
    };
  }

  const isNeuro =
    clean.includes("headache") ||
    clean.includes("migraine") ||
    clean.includes("neuro") ||
    clean.includes("brain") ||
    clean.includes("vertigo") ||
    clean.includes("dizzy") ||
    clean.includes("seizure") ||
    clean.includes("stroke");

  const isOrtho =
    clean.includes("knee") ||
    clean.includes("ortho") ||
    clean.includes("joint") ||
    clean.includes("bone") ||
    clean.startsWith("k");

  const isCardio =
    /\bcardio(?:\b|log|thoracic|vascular)/.test(clean) ||
    clean.includes("heart") ||
    clean.includes("chest") ||
    clean.includes("angio") ||
    clean.includes("ecg") ||
    clean.includes("bypass") ||
    clean.includes("cardiac") ||
    clean === "c" ||
    clean === "ch";

  const isKnownDoctorOrSymptom =
    clean.includes("doctor") ||
    clean.includes("shetty") ||
    clean.includes("devi") ||
    clean.includes("ananya") ||
    clean.includes("vivek") ||
    clean.includes("menon") ||
    clean.includes("raghuraman") ||
    clean.includes("fever") ||
    clean.includes("cough") ||
    clean.includes("pain") ||
    clean.includes("headache") ||
    clean.includes("neuro") ||
    clean.includes("brain") ||
    clean.includes("cancer") ||
    clean.includes("pediatric");

  // If query is an unrecognised typo / gibberish with no medical tokens:
  if (!specialist && !isNeuro && !isOrtho && !isCardio && !isKnownDoctorOrSymptom && clean.length > 0) {
    return {
      categoryTitle: `No matches found for "${query}"`,
      proximityTier: proximity.tier,
      proximityMessage: `No doctors found near ${location}`,
      matchCountText: "0 matching results",
      pulseRecommendationText: "Describe your symptoms to Pulse AI",
      doctors: [],
      relatedSpecialties: ["Cardiology", "Orthopaedics", "Neurology", "Pediatrics", "Oncology", "Gastroenterology"],
      treatments: [],
      articles: [],
      status: "empty",
    };
  }

  const baseResults = isNeuro
    ? NEUROLOGY_RESULTS
    : isOrtho
      ? ORTHOPAEDICS_RESULTS
      : isCardio || !specialist
        ? CARDIOLOGY_RESULTS
        : { ...CARDIOLOGY_RESULTS, doctors: [], treatments: [], articles: [], relatedSpecialties: [] };
  const categoryTitle = isNeuro
    ? "Recommended neurology & headache specialists"
    : isOrtho
      ? "Recommended orthopaedic doctors"
      : "Recommended doctors";

  if (proximity.tier === "videoOnly" || specialist) {
    const matches = previewMatches(query, baseResults.doctors);
    const localId = getCityId(proximity.nearestHubName ?? parsedCity);
    const local = matches.filter(doc => localId !== null && getCityId(doc.city) === localId && doc.consultationType !== "video");
    if (!local.length) {
      const result = consultationResults(baseResults, query, parsedCity, matches, distance, true);
      return { ...result, proximityTier: proximity.tier };
    }
    return { ...baseResults, doctors: prioritizeDoctorsByArea(local, selectedArea), totalDoctors: local.length, status: "success",
      proximityTier: proximity.tier, proximityMessage: proximity.contextMessage,
      matchCountText: proximity.contextMessage };
  }

  let tailoredDoctors: DoctorCardData[] = [];
  if (proximity.tier === "local") {
    tailoredDoctors = prioritizeDoctorsByArea(
      baseResults.doctors.map((doc) => ({
        ...doc,
        city: parsedCity,
        consultationType: doc.consultationType ?? ("both" as const),
        hospital: doc.hospital,
      })),
      selectedArea
    );
  } else {
    const distNote = proximity.distanceKm ? ` (${proximity.distanceKm} km)` : " (within 100 km)";
    tailoredDoctors = baseResults.doctors.map((doc) => ({
      ...doc,
      city: proximity.nearestHubName || "Bangalore",
      consultationType: doc.consultationType ?? ("both" as const),
      hospital: `${doc.hospital}${distNote}`,
      distanceNote: `${proximity.distanceKm || 38} km away`,
    }));
  }

  return {
    ...baseResults,
    categoryTitle,
    proximityTier: proximity.tier,
    proximityMessage: proximity.contextMessage,
    matchCountText: proximity.contextMessage,
    status: "success",
    doctors: tailoredDoctors,
  };
}

/**
 * Live predictive intelligence querying the upstream search API.
 * Proposes complete sentences and natural suggestion queries true to user input.
 */
export async function fetchLiveApiPredictions(
  query: string,
  location: string = "Bangalore",
  signal?: AbortSignal
): Promise<PredictiveState | null> {
  const clean = query.trim();
  if (!clean || clean.length < 1) return null;

  try {
    const cityId = getCityId(location);
    const apiRes = await searchHealthcare(clean, cityId, signal);

    if (!apiRes) return null;

    const matchedDoctor = apiRes.doctors[0];
    const matchedSpeciality = apiRes.specialities[0] || apiRes.subSpecialities[0];
    const matchedProcedure = apiRes.procedures[0] || apiRes.treatments[0];

    if (!matchedDoctor && !matchedSpeciality && !matchedProcedure) {
      return null;
    }

    const suggestions: string[] = [];

    if (matchedDoctor) {
      suggestions.push(`${matchedDoctor.name} - ${matchedDoctor.speciality || "Specialist"}`);
      suggestions.push(`Book appointment with ${matchedDoctor.name}`);
    }

    if (matchedSpeciality) {
      suggestions.push(`${matchedSpeciality.name} doctor near me`);
      suggestions.push(`Top ${matchedSpeciality.name} specialists in ${location}`);
    }

    if (matchedProcedure) {
      suggestions.push(`${matchedProcedure.name} consultation in ${location}`);
    }

    if (apiRes.doctors.length > 1 && suggestions.length < 4) {
      const doc2 = apiRes.doctors[1];
      suggestions.push(`${doc2.name} - ${doc2.speciality || "Doctor"}`);
    }

    if (apiRes.specialities.length > 1 && suggestions.length < 4) {
      suggestions.push(`${apiRes.specialities[1].name} clinic in ${location}`);
    }

    const uniqueSuggestions = Array.from(new Set(suggestions)).slice(0, 4);

    let target = "";
    const lowerClean = clean.toLowerCase();

    if (lowerClean.startsWith("dr") && matchedDoctor) {
      target = `${matchedDoctor.name} consultation in ${location}`;
    } else if (matchedSpeciality && matchedSpeciality.name.toLowerCase().startsWith(lowerClean)) {
      target = `${matchedSpeciality.name} specialist in ${location}`;
    } else if (matchedSpeciality) {
      target = `I need a consultation for ${matchedSpeciality.name} in ${location}`;
    } else if (matchedDoctor) {
      target = `Consult ${matchedDoctor.name} in ${location}`;
    } else if (matchedProcedure) {
      target = `${matchedProcedure.name} procedure in ${location}`;
    } else {
      target = `${clean} specialist consultation in ${location}`;
    }

    const suffix = computePredictionSuffix(target, clean);

    let intent: "cardiology" | "orthopaedics" | "general" = "general";
    let intentLabel = "Clinical Care";

    const combinedName = (matchedSpeciality?.name || matchedDoctor?.speciality || "").toLowerCase();
    if (combinedName.includes("cardio") || combinedName.includes("heart")) {
      intent = "cardiology";
      intentLabel = "Cardiology";
    } else if (combinedName.includes("ortho") || combinedName.includes("joint") || combinedName.includes("knee")) {
      intent = "orthopaedics";
      intentLabel = "Orthopaedics";
    } else if (matchedSpeciality?.name) {
      intent = "general";
      intentLabel = matchedSpeciality.name;
    }

    return {
      fullText: target,
      suffix,
      suggestions: uniqueSuggestions,
      intent,
      intentLabel,
    };
  } catch {
    return null;
  }
}

/**
 * ═════════════════════════════════════════════════════════════════════════════════
 * SEARCH LIMITS & UTILITIES (AUDIO: 3 MIN MAX | TEXT INPUT: 500 WORDS MAX)
 * ═════════════════════════════════════════════════════════════════════════════════
 */
export const MAX_SEARCH_WORDS = 500;
export const MAX_AUDIO_DURATION_SECONDS = 180; // 3 minutes maximum limit

/**
 * Accurately count words separated by whitespace
 */
export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

/**
 * Clamp text to maximum words allowed
 */
export function enforceWordLimit(text: string, maxWords: number = MAX_SEARCH_WORDS): string {
  const trimmed = text.trim();
  if (!trimmed) return text;
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(" ");
}

/**
 * Format elapsed seconds into mm:ss format
 */
export function formatAudioDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

/** Shared search fixtures let the booking resolver preserve existing doctor identities. */
export const allSearchDataDoctors: DoctorCardData[] = [
  ...SEMANTIC_C_RESULTS.doctors, ...CARDIOLOGY_RESULTS.doctors, ...NEUROLOGY_RESULTS.doctors, ...ORTHOPAEDICS_RESULTS.doctors,
  ...previewSpecialists,
];
