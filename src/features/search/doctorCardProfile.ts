import { design20Directory, getDesign20DirectoryDoctor } from "./design20Directory";
import { doctorNameSlug, doctorProfilePath } from "./doctorProfileUrl";
import { buildSearchUrl } from "./searchTabs";
import type { ConsultationMode } from "./doctorListing";

interface DoctorCardIdentity {
  name: string;
  hospital: string;
  id?: string;
  city?: string;
  profileSlug?: string;
  speciality?: string;
  consultationType?: "in-person" | "video" | "both";
  isVideoConsult?: boolean;
}

/** Both discovery actions resolve the same doctor and visit context. */
export function doctorCardProfileHref(card: DoctorCardIdentity, location = card.city, selectedMode?: ConsultationMode) {
  const nameSlug = doctorNameSlug(card.name);
  const slug = card.name === "Dr. Ashley D'Cruz" ? "dr-ashley" : card.profileSlug || nameSlug;
  const byId = card.id ? getDesign20DirectoryDoctor(card.id) : null;
  const affiliation = design20Directory.find(item => doctorNameSlug(item.name) === nameSlug
    && (item.hospital === card.hospital || item.hospitals?.includes(card.hospital))
    && (!card.city || item.city === card.city));
  const doctor = byId && doctorNameSlug(byId.name) === nameSlug ? byId : affiliation ?? getDesign20DirectoryDoctor(slug);
  const video = card.isVideoConsult || card.consultationType === "video" || doctor?.modes.hospital === false;
  const params = new URLSearchParams({
    mode: selectedMode ?? (video ? "video" : "hospital"),
    hospital: card.hospital || doctor?.hospital || "",
    returnTo: buildSearchUrl({ q: card.name, location: location || doctor?.city }),
  });
  if (doctor) return `${doctorProfilePath(doctor)}?${params}`;

  const apiId = card.id?.match(/^(?:doc-)?([0-9]+)$/)?.[1];
  const profileSlug = apiId ? `${slug}-nh-${apiId}` : slug;
  return `/doctors/${encodeURIComponent(profileSlug)}?${params}`;
}

export function doctorCardBookingHref(card: DoctorCardIdentity, location = card.city, selectedMode?: ConsultationMode) {
  return doctorCardProfileHref(card, location, selectedMode) + "&startBooking=1";
}
