import records from "./emergency-locations.json";
import type { DoctorListingItem } from "@/features/search/doctorListing";
import { doctorProfileSlug } from "@/features/search/doctorProfileUrl";
import { design20PreviewPortrait } from "@/features/search/design20PreviewPortrait";

/** Only the clinical details already captured for the city pages; no availability is inferred. */
const emergencyProfiles: DoctorListingItem[] = records.flatMap(location => location.doctors.map((doctor, index) => ({
  id: `emergency-${doctor.id}`, name: doctor.name, city: location.city,
  designation: doctor.designation ?? undefined, speciality: "Emergency Medicine",
  degrees: doctor.qualifications.join(", "), hospital: doctor.hospital,
  img: design20PreviewPortrait(String(doctor.id), doctor.image || "preview", index),
  experience: "", fee: "", rating: 0, reviews: 0, availability: {},
  modes: { hospital: null, video: null },
})));

export function getEmergencyDoctorProfile(slug: string): DoctorListingItem | null {
  return emergencyProfiles.find(doctor => doctorProfileSlug(doctor) === slug) ?? null;
}
