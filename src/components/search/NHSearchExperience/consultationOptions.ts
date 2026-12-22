import { design3CityDoctors } from "@/features/search/design3CityDoctors";
import { presentationDoctorName } from "@/features/design-preview/presentationCopy";
import { getCityId, NH_CITIES } from "@/lib/searchService";
import type { DoctorCardData, SearchResultsData } from "./searchData";

export interface ConsultationOptions {
  description: string;
  video: DoctorCardData[];
  cities: { name: string; doctors: DoctorCardData[]; distanceKm?: number }[];
  preview: boolean;
}

// The unscoped search response includes the practice in hospitalName. Don't
// assume the patient's city when the response doesn't identify a practice.
export function practiceCity(hospital: string): string {
  if (/^(?:Narayana Health City|Mazumdar Shaw Medical Cent(?:re|er)|Narayana Institute of Cardiac Sciences)$/i.test(hospital)) return "Bangalore";
  if (/^SRCC Children's Hospital$/i.test(hospital)) return "Mumbai";
  return cityInHospitalName(hospital);
}

export function cityInHospitalName(hospital: string): string {
  const parts = hospital.toLowerCase().split(/[^a-z]+/).filter(Boolean);
  if (parts.includes("bengaluru")) return "Bangalore";
  if (parts.includes("gurgaon")) return "Gurugram";
  if (parts.includes("mysuru")) return "Mysore";
  return NH_CITIES.find(city => parts.includes(city.value.toLowerCase()))?.value ?? "";
}

// Fictional offline examples only. These also register with the preview
// booking flow, so each city, doctor and consultation mode survives a click.
function previewPractice(city: string, speciality: string, doctors: {
  name: string; image: string; video?: boolean; id?: string;
}[]): DoctorCardData[] {
  return doctors.map(({ name, image, video, id }) => ({
    id: id ?? "preview-" + name.toLowerCase().replaceAll(" ", "-"),
    name: "Dr. " + name, city, image, speciality,
    hospital: "Narayana Central Hospital, " + city,
    experience: "", consultationType: video ? "both" : "in-person",
  }));
}

export const previewSpecialists = [
  ...previewPractice("Mumbai", "Adult & Paediatric Cardiac Surgery", [
    { id: "preview-cardiac-mumbai", name: "Nisha Rao", image: "/assets/doctor_2.png" },
  ]),
  ...previewPractice("Dharwad", "Adult & Paediatric Cardiac Surgery", [
    { id: "preview-cardiac-dharwad", name: "Arjun Shah", image: "/assets/doctor_3.png" },
  ]),
  ...previewPractice("Mumbai", "Cardiac Surgeon", [
    { name: "Rohit Kulkarni", image: "/images/misc/doctor_avatar_male_v2.png", video: true },
    { name: "Neha Deshpande", image: "/doctors/doc_ananya.jpg", video: true },
    { name: "Sameer Joshi", image: "/assets/doctor_1.png" },
  ]),
  ...previewPractice("Dharwad", "Cardiac Surgeon", [
    { name: "Anita Hegde", image: "/images/misc/doctor_avatar_female_v2.png", video: true },
    { name: "Kiran Patil", image: "/doctors/doc_vivek.jpg", video: true },
    { name: "Radhika Bhat", image: "/assets/doctor_2.png" },
  ]),
  ...previewPractice("Bangalore", "Cardiac Surgeon", [
    { name: "Harini Prakash", image: "/images/misc/doctor_avatar_female_v2.png" },
    { name: "Suresh Gowda", image: "/assets/doctor_3.png" },
  ]),
  ...previewPractice("Mumbai", "Cardiologist", [
    { name: "Pallavi Naik", image: "/images/misc/doctor_avatar_female_v2.png", video: true },
    { name: "Amit Gokhale", image: "/images/misc/doctor_avatar_male_v2.png", video: true },
    { name: "Priyanka Kale", image: "/assets/doctor_2.png" },
    { name: "Jayant Patil", image: "/assets/doctor_3.png" },
  ]),
  ...previewPractice("Dharwad", "Cardiologist", [
    { name: "Deepak Kamath", image: "/assets/doctor_1.png" },
    { name: "Shalini Pai", image: "/images/misc/doctor_avatar_female_v2.png" },
    { name: "Nagesh Rao", image: "/images/misc/doctor_avatar_male_v2.png" },
    { name: "Smita Shekar", image: "/assets/hero_doctor.png", video: true },
  ]),
];

const cityFixtures: DoctorCardData[] = design3CityDoctors.map(doc => ({
  id: doc.id, name: presentationDoctorName(doc.name), speciality: doc.speciality,
  city: doc.city, hospital: doc.hospital, image: doc.img, experience: doc.experience,
  consultationType: doc.modes.video && doc.modes.hospital ? "both" : doc.modes.video ? "video" : "in-person",
}));

const cardiacSurgery = /(?:cardiac|heart|cardio[ -]?thoracic|cardiovascular)(?:\s+(?:and|&)\s+vascular)?\s+surg|\bctvs\b/i;
const child = /pa?ediatr|child|kids?\b/i;

/** Keep a request for a surgeon distinct from a cardiology consultation. */
export function requestedSpecialist(query: string) {
  if (cardiacSurgery.test(query)) {
    return child.test(query)
      ? { label: "paediatric cardiac surgeons", matches: (s: string) => cardiacSurgery.test(s) && child.test(s) }
      : { label: "cardiac surgeons", matches: (s: string) => cardiacSurgery.test(s) };
  }
  if (/cardiolog|heart (doctor|specialist)/i.test(query)) {
    return { label: child.test(query) ? "paediatric cardiologists" : "cardiologists",
      matches: (s: string) => /cardiolog/i.test(s) && (!child.test(query) || child.test(s)) };
  }
  if (/ortho|knee|joint|bone/i.test(query)) {
    return { label: "orthopaedic specialists", matches: (s: string) => /ortho|knee|joint|bone/i.test(s) };
  }
  if (/neurolog/i.test(query)) return { label: "neurologists", matches: (s: string) => /neurolog/i.test(s) };
  if (/pulmonolog/i.test(query)) return { label: "pulmonologists", matches: (s: string) => /pulmonolog/i.test(s) };
  if (/pa?ediatr/i.test(query)) return { label: "paediatricians", matches: (s: string) => /pa?ediatrician/i.test(s) };
  return null;
}

export function previewMatches(query: string, base: DoctorCardData[]) {
  const specialist = requestedSpecialist(query);
  if (!specialist) return base;
  const candidates = child.test(query) && cardiacSurgery.test(query)
    ? previewSpecialists
    : [...base, ...previewSpecialists, ...cityFixtures];
  return candidates.filter(doc => specialist.matches(doc.speciality));
}

export function consultationResults(
  base: SearchResultsData,
  query: string,
  location: string,
  matches: DoctorCardData[],
  distance: (city: string) => number,
  preview: boolean,
): SearchResultsData {
  const video = new Map<string, DoctorCardData>();
  const byCity = new Map<string, Map<string, DoctorCardData>>();
  // Keep the nearest known practice for a doctor with several video listings.
  // A missing city can still offer video, but must never imply a local visit.
  const distances = new Map<string, number>();
  const rank = (city: string) => {
    if (!city) return Infinity;
    const value = distances.get(city) ?? distance(city);
    distances.set(city, value);
    return value;
  };
  for (const doctor of matches) {
    const { city, consultationType: mode } = doctor;
    // A clinician may be listed at multiple hospitals. Show one video card
    // and keep their in-person practice separately in each matching city.
    const key = preview ? doctor.name : doctor.id;
    if (mode === "both" || mode === "video") {
      const prior = video.get(key);
      if (!prior || (city && (!prior.city || rank(city) < rank(prior.city)))) video.set(key, doctor);
    }
    if (!city || city === location || (mode !== "both" && mode !== "in-person")) continue;
    if (getCityId(location) !== null && getCityId(city) === getCityId(location)) continue;
    const group = byCity.get(city) ?? new Map<string, DoctorCardData>();
    group.set(key, doctor);
    byCity.set(city, group);
  }
  const cities = [...byCity].map(([name, doctors]) => {
    const km = rank(name);
    return { name, doctors: [...doctors.values()], distanceKm: Number.isFinite(km) && km >= 0 ? km : undefined };
  }).sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity) || a.name.localeCompare(b.name));
  const videoDoctors = [...video.values()].sort((a, b) => rank(a.city) - rank(b.city));
  const label = requestedSpecialist(query)?.label;
  const reason = label
    ? `We couldn’t find any ${label} in ${location} for an in-person visit.`
    : `We couldn’t find an in-person match for “${query}” in ${location}.`;
  const next = video.size && cities.length ? "Consult by video or choose another city."
    : video.size ? "You can consult by video." : "Choose another city for your visit.";
  const description = reason + " " + next;
  const doctors = [...new Set([...videoDoctors, ...cities.flatMap(city => city.doctors)])];
  return {
    ...base, doctors, totalDoctors: doctors.length, status: doctors.length ? "success" : "empty",
    proximityMessage: description, matchCountText: description,
    consultationOptions: doctors.length ? { video: videoDoctors, cities, description, preview } : undefined,
  };
}
