import snapshot from "@/data/health-checkups/facilities-directory.json";
import profileDetails from "@/data/facilityProfileDetails.json";
import { FACILITIES } from "@/lib/data/facilities";
import { getDoctorProfileHospitalImage } from "@/features/search/doctorProfileHospitalImages";

interface ProfileDetails {
  latitude?: number;
  longitude?: number;
  specialities: string[];
}

export interface DirectoryFacility extends ProfileDetails {
  id: number;
  profilePath: string;
  name: string;
  city: string;
  place: string;
  address: string;
  type: "hospital" | "clinic";
  image: string;
}

const states: Record<string, string> = {
  Bangalore: "Karnataka", Kolar: "Karnataka", Mysore: "Karnataka", Shimoga: "Karnataka",
  Dharwad: "Karnataka", Davangere: "Karnataka", Kolkata: "West Bengal", Howrah: "West Bengal",
  Barasat: "West Bengal", Delhi: "Delhi", Mumbai: "Maharashtra", Jaipur: "Rajasthan",
  Ahmedabad: "Gujarat", Hosur: "Tamil Nadu", Guwahati: "Assam", Gurugram: "Haryana",
  Jamshedpur: "Jharkhand", Raipur: "Chhattisgarh",
};

// This clinic joined the published Bangalore directory after the shared snapshot.
const banashankariClinic = {
  profileUrl: "https://www.narayanahealth.org/hospitals-clinics/bangalore/narayana-clinic-banashankari",
  cmsId: 2041, name: "Narayana Clinic - Banashankari, Bangalore", city: "Bangalore",
  address: "No. 947, 21st Main Road, 2nd Phase, Hosakerehalli Layout, Banashankari 2nd Stage, Bengaluru, Karnataka",
};

// Services are from each linked NH profile, and coordinates from its published directions.
// Facilities without a usable map pin remain searchable without a proximity claim.
const details: Record<string, ProfileDetails> = profileDetails;
const names: Record<string, string> = {
  "Cardiac sciences": "Cardiac Sciences", "Cardiology - Adult": "Adult Cardiology",
  Orthopedic: "Orthopaedics", Orthopedics: "Orthopaedics", "Orthopedic Surgery": "Orthopaedic Surgery",
  Pediatric: "Paediatrics", Pediatrics: "Paediatrics", Gynecology: "Gynaecology", OBG: "Obstetrics & Gynaecology",
};

export const facilities: DirectoryFacility[] = [...snapshot.facilities, banashankariClinic].flatMap(f => {
  if (!f.city || !f.cmsId) return [];
  const entry = FACILITIES.find(unit => unit.id === `nh-${f.cmsId}`);
  const place = [...new Set([entry?.locality, f.city, states[f.city]].filter(Boolean))].join(", ");
  const profile = details[f.cmsId];
  return [{
    profilePath: f.cmsId === 89 ? "/hospitals-clinics/hosur/narayana-clinic-hosur" : new URL(f.profileUrl).pathname,
    ...profile, id: f.cmsId, name: f.name.trim().replace(/\s+/g, " "), city: f.city, place,
    address: f.address?.trim() || place, type: entry?.type ?? (/clinic|aarogyam/i.test(f.name) ? "clinic" : "hospital"),
    image: getDoctorProfileHospitalImage(f.name)?.src ?? `/images/hospitals/directory/${f.cmsId}.webp`,
    specialities: [...new Set((profile?.specialities ?? []).map(s => names[s] ?? s))],
  }];
});
