import type { DirectoryFacility } from "@/app/hospitals-clinics/facilities";
import type { FeaturedDoctorCardItem } from "@/components/ui/FeaturedDoctorsSection";
import { getSpecialityFeaturedDoctors } from "@/data/specialityFeaturedDoctors";
import { design20Directory } from "@/features/search/design20Directory";
import { design20DirectorySource } from "@/features/search/design20DirectoryData";
import { doctorProfileEditorial } from "@/features/search/doctorProfileEditorial";
import {
  capturedDoctorProfiles,
  getCapturedDoctorProfileBySlug,
} from "@/features/search/doctorProfileSource";

const MAX_FEATURED_DOCTORS = 4;
const MAX_CARD_BIO_CHARS = 285;

const STOP_SECTION_HEADING =
  /^(?:post\s+held|positions?\s+held|rare\s*\/?\s*unique|key\s+procedures|awards?|qualifications?|languages?|memberships?)\b/i;

function normalizeKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/bengaluru/g, "bangalore")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Normalizes clinician card summaries to match the concise Dr. Devi Prasad Shetty
 * Featured Doctor card budget (~285 characters), truncating cleanly at a sentence
 * or word boundary so every card preserves uniform box proportions on Web & MWeb.
 */
function truncateBioToCardBudget(raw: string, maxChars = MAX_CARD_BIO_CHARS): string {
  const compact = raw.replace(/\s+/g, " ").trim();
  if (compact.length <= maxChars) return compact;

  const slice = compact.slice(0, maxChars);
  const lastPeriod = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("! "), slice.lastIndexOf("? "));
  if (lastPeriod >= Math.floor(maxChars * 0.58)) {
    return slice.slice(0, lastPeriod + 1).trim();
  }

  const lastSpace = slice.lastIndexOf(" ");
  const trimmed = (lastSpace > 0 ? slice.slice(0, lastSpace) : slice).replace(/[,;:\-\u2013\u2014]+$/, "").trim();
  return `${trimmed}…`;
}

function cleanNarrativeBio(rawText?: string, fallbackSummary?: readonly string[]): string {
  if (fallbackSummary?.length) {
    return truncateBioToCardBudget(fallbackSummary.join(" "));
  }
  if (!rawText) return "";

  const lines = rawText
    .replace(/\\r\\n|\r\n/g, "\n")
    .split(/\n+/)
    .map((line) => line.replace(/^["'\s]+|["'\s]+$/g, "").trim())
    .filter(Boolean);

  const paragraphs: string[] = [];
  for (const line of lines) {
    if (STOP_SECTION_HEADING.test(line)) break;
    paragraphs.push(line);
    if (paragraphs.join(" ").length >= MAX_CARD_BIO_CHARS) break;
  }
  return truncateBioToCardBudget(paragraphs.join(" "));
}

function buildFactualDoctorSummary(
  name: string,
  designation: string | undefined,
  specialties: readonly string[],
  hospitalName: string,
  expertise?: readonly string[],
  qualifications?: string
): string {
  const role = designation || "Consultant";
  const specText = specialties.filter(Boolean).slice(0, 2).join(" & ");
  const expText = expertise?.filter(Boolean).slice(0, 3).join(", ");
  const intro = specText
    ? `${name} serves as ${role} in ${specText} at ${hospitalName}.`
    : `${name} serves as ${role} at ${hospitalName}.`;
  const focus = expText ? `Clinical areas of focus include ${expText}.` : "";
  const creds = qualifications ? `Qualifications: ${qualifications}.` : "";
  return truncateBioToCardBudget([intro, focus, creds].filter(Boolean).join(" "));
}

/**
 * Resolves curated Featured Doctors for a facility detail page, prioritizing
 * verified captured unit profiles before speciality-matched clinicians.
 */
export function getFacilityFeaturedDoctors(unit: DirectoryFacility): FeaturedDoctorCardItem[] {
  const results: FeaturedDoctorCardItem[] = [];
  const seenNames = new Set<string>();
  const unitKey = normalizeKey(unit.name);

  const addDoctor = (item: FeaturedDoctorCardItem) => {
    if (!item.image) return;
    const key = normalizeKey(item.name);
    if (seenNames.has(key)) return;
    seenNames.add(key);
    results.push(item);
  };

  // 1. Verified captured clinician profiles affiliated directly with this unit
  for (const profile of capturedDoctorProfiles) {
    if (results.length >= MAX_FEATURED_DOCTORS) break;
    if (!profile.overview.image) continue;

    const matchesUnit = profile.overview.locations.some(
      (loc) => loc.id === unit.id || normalizeKey(loc.name) === unitKey
    );
    if (!matchesUnit) continue;

    const editorial = doctorProfileEditorial[`d20-${profile.slug}`]?.summary;
    const bio =
      cleanNarrativeBio(profile.about?.text, editorial) ||
      buildFactualDoctorSummary(
        profile.name,
        profile.overview.designation,
        profile.overview.mainSpecialties,
        unit.name,
        profile.overview.subSpecialties,
        profile.overview.qualifications.join(", ")
      );

    addDoctor({
      name: profile.name,
      designation: profile.overview.designation,
      speciality: profile.overview.mainSpecialties.join(", ") || profile.overview.designation,
      experience: profile.overview.experience,
      hospital: unit.name,
      image: profile.overview.image,
      bio,
      profileSlug: profile.slug,
    });
  }

  // 2. Unit-sampled & unit-affiliated verified Bangalore directory clinicians
  if (results.length < MAX_FEATURED_DOCTORS) {
    const unitSnapshot = design20DirectorySource.units.find(
      (entry) => Number(entry.id) === unit.id || normalizeKey(entry.name) === unitKey
    );
    const sampledIds = new Set(unitSnapshot?.sampledDoctorIds ?? []);
    const candidateDoctors = design20Directory.filter((doc) => {
      const bareId = doc.id.replace(/^d20-/, "");
      const inUnitSample = sampledIds.has(bareId);
      const matchesHospital = [doc.hospital, ...(doc.hospitals ?? [])].some(
        (hosp) => normalizeKey(hosp) === unitKey
      );
      return inUnitSample || matchesHospital;
    });

    for (const doc of candidateDoctors) {
      if (results.length >= MAX_FEATURED_DOCTORS) break;
      if (!doc.img) continue;

      const captured = doc.profileSlug ? getCapturedDoctorProfileBySlug(doc.profileSlug) : null;
      const rawSource = design20DirectorySource.doctors.find(
        (entry) => `d20-${entry.id}` === doc.id
      );
      const fullPortrait =
        captured?.overview.image ||
        (rawSource?.imagePath?.includes("-profile.") ? rawSource.imagePath : doc.img);
      const editorial = doctorProfileEditorial[doc.id]?.summary;
      const bio =
        cleanNarrativeBio(captured?.about?.text, editorial) ||
        buildFactualDoctorSummary(
          doc.name,
          doc.designation,
          doc.speciality.split(/\s*,\s*/),
          unit.name,
          doc.expertise,
          doc.degrees
        );

      addDoctor({
        name: doc.name,
        designation: doc.designation,
        speciality: doc.speciality || doc.designation,
        experience: captured?.overview.experience || rawSource?.experienceLabel || undefined,
        hospital: unit.name,
        image: fullPortrait,
        bio,
        profileSlug: doc.profileSlug || doc.id,
      });
    }
  }

  // 3. Regional hospitals & clinics outside the captured directory sample:
  //    select speciality-matched senior NH clinicians matching the unit's clinical scope.
  if (results.length < 3) {
    const specList = unit.specialities.length ? unit.specialities : ["Cardiac Sciences"];
    const pools = [
      ...specList.flatMap((spec) =>
        getSpecialityFeaturedDoctors(spec, /cardiac|heart/i.test(spec))
      ),
      ...getSpecialityFeaturedDoctors("cardiac", true),
      ...getSpecialityFeaturedDoctors("oncology", false),
      ...getSpecialityFeaturedDoctors("orthopaedics", false),
      ...getSpecialityFeaturedDoctors("neuro", false),
    ];

    for (const doc of pools) {
      if (results.length >= MAX_FEATURED_DOCTORS) break;
      addDoctor({
        name: doc.name,
        designation: doc.designation,
        speciality: doc.speciality || doc.designation,
        experience: doc.experience,
        hospital: doc.hospital,
        image: doc.image,
        bio: truncateBioToCardBudget(doc.bio),
        profileSlug: doc.profileSlug,
      });
    }
  }

  return results;
}
