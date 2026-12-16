import records from "./emergency-locations.json";
import { HOSPITALS_DIRECTORY_DATA } from "@/data/hospitalsDirectoryData";
import { emergencyHospitalPhoto } from "./hospital-photos";

export interface EmergencyCityLink { slug: string; city: string }
export interface EmergencyLocation {
  slug: string; city: string; source: string; title: string; intro: string[];
  hospitalTitle: string; doctorTitle: string; why: string[];
  facilitiesIntro: string[]; facilities: string[]; whyImage: string; facilitiesImage: string;
  hospitals: { id: number; name: string; address: string; slug: string; image: string; href?: string }[];
  doctors: { id: number; name: string; designation: string | null; qualifications: string[]; hospital: string; image: string }[];
}

// Snapshot of the live city emergency pages linked from NH's footer, checked 1 Dec 2026.
// Missing clinician photos and empty clinician lists remain missing; no availability is invented.
const locations: EmergencyLocation[] = records;
export const emergencyCityLinks: EmergencyCityLink[] = locations.map(({ slug, city }) => ({ slug, city }));
const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
export function getEmergencyLocation(slug: string): EmergencyLocation | undefined {
  const location = locations.find(item => item.slug === slug);
  if (!location) return undefined;
  // The live Howrah page omits this shared network-level section.
  const why = location.why.length ? location.why : locations.find(item => item.slug === "bangalore")?.why ?? [];
  return { ...location, why, whyImage: "/emergency/locations/why-emergency-care-restored.webp", facilitiesImage: "/emergency/locations/emergency-facilities-restored.webp", hospitals: location.hospitals.map(hospital => {
    const equivalent = HOSPITALS_DIRECTORY_DATA.find(item => normalize(item.name) === normalize(hospital.name));
    return {
      ...hospital,
      image: emergencyHospitalPhoto(hospital.id),
      href: equivalent ? `/hospitals/${equivalent.slug}` : `https://www.narayanahealth.org/${hospital.slug}`,
    };
  }) };
}
