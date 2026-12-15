import { cache } from "react";
import { doctorsData } from "@/data/doctors";
import { FLAGSHIP_TOP_DOCTORS } from "@/data/procedureDetailGenerator";
import { RADIO_BROADCASTERS } from "@/data/communityRadioData";
import { MOCK_DOCTORS } from "@/features/pulse-ai/doctorCards";
import { mockDoctors } from "@/components/ai-search/doctorCards";
import { EXPERT_DOCTORS } from "@/components/blog/expertDoctors";
import { searchCardDoctors } from "@/components/search/NHSearchExperience/searchCardDoctors";
import { fetchHealthcareSearch } from "@/lib/server/healthcareSearch";
import { normalizeSearchResponse, type RawApiResponse } from "@/lib/searchService";
import { fromApiDoctor, type DoctorListingItem } from "./doctorListing";
import { doctorNameSlug } from "./doctorProfileUrl";

interface PublicCard {
  name: string;
  speciality: string;
  hospital: string;
  city?: string;
}
const cards: PublicCard[] = [
  ...doctorsData.map(doctor => ({ ...doctor, city: doctor.location })),
  ...FLAGSHIP_TOP_DOCTORS, ...EXPERT_DOCTORS, ...MOCK_DOCTORS, ...mockDoctors,
  ...Object.values(searchCardDoctors),
  ...RADIO_BROADCASTERS.map(doctor => ({ ...doctor, speciality: doctor.role })),
];

/** Resolve shared and refreshed discovery links from their source data, including live-only doctors. */
export const getDiscoveryCardDoctor = cache(async (slug: string, hospital = ""): Promise<DoctorListingItem | null> => {
  const matches = cards.filter(item => doctorNameSlug(item.name) === slug);
  const card = matches.find(item => item.hospital === hospital) ?? matches[0];
  if (card) return {
    id: slug, profileSlug: slug, name: card.name, speciality: card.speciality,
    hospital: card.hospital, city: card.city ?? "", degrees: "", experience: "", img: "", fee: "",
    rating: 0, reviews: 0, availability: {}, modes: { hospital: null, video: null },
  };

  const live = /^(dr-[a-z0-9-]{1,180})-nh-(\d{1,12})$/.exec(slug);
  if (!live) return null;
  try {
    const data = await fetchHealthcareSearch(live[1].slice(3).replaceAll("-", " "));
    const doctor = normalizeSearchResponse(data as RawApiResponse).doctors.find(
      item => String(item.id) === live[2] && doctorNameSlug(item.name) === live[1],
    );
    return doctor ? { ...fromApiDoctor(doctor), id: slug, profileSlug: slug } : null;
  } catch {
    return null;
  }
});
