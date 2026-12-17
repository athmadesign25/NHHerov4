import type { DirectoryFacility } from "@/app/hospitals-clinics/facilities";
import { doctorsData } from "@/data/doctors";
import { design20Directory } from "@/features/search/design20Directory";
import { design20DirectorySource } from "@/features/search/design20DirectoryData";
import {
  capturedDoctorProfiles,
  getCapturedDoctorProfileBySlug,
} from "@/features/search/doctorProfileSource";

export interface FacilityUnitDoctor {
  id: string;
  name: string;
  designation?: string;
  specialities: string[];
  primarySpeciality: string;
  experience?: string;
  degrees?: string;
  hospital: string;
  image: string;
  profileHref: string;
  bookHref: string;
  /** First alphabetic character of the doctor's name ignoring titles like "Dr." or "Prof.". */
  letter: string;
}

const MIN_UNIT_ROSTER = 6;
const MAX_UNIT_ROSTER = 24;

function normalizeKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/bengaluru/g, "bangalore")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function extractSortLetter(name: string): string {
  const stripped = name
    .replace(/^(?:dr|prof|mr|ms|mrs)\.?\s+/i, "")
    .trim();
  const match = stripped.match(/[a-z]/i);
  return match ? match[0].toUpperCase() : "A";
}

function formatExperience(raw?: string): string | undefined {
  if (!raw?.trim()) return undefined;
  const num = raw.match(/\d+(?:\.\d+)?/)?.[0];
  return num ? `${num}+ yrs` : raw.trim();
}

const NON_SPECIALITY_ROLE =
  /^(?:(?:senior|junior|associate|visiting|lead|chief|principal|attending|staff)\s+)?(?:consultant|specialist|doctor|physician|surgeon|director|chairman|hod|head(?:\s+of\s+department)?|medical\s+officer)$/i;

function cleanSpecialityList(raw: readonly (string | undefined)[]): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const item of raw) {
    if (!item) continue;
    for (const part of item.split(/\s*,\s*/)) {
      const trimmed = part.trim();
      if (!trimmed || NON_SPECIALITY_ROLE.test(trimmed)) continue;
      const key = trimmed.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(trimmed);
    }
  }
  return list;
}

function toSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/**
 * Resolves the full filterable doctor roster available at a hospital or clinic unit.
 * Prioritizes verified captured unit profiles and unit-affiliated directory doctors,
 * then enriches regional units outside the Bangalore capture sample with speciality-matched
 * clinicians so every unit has a working Search + Speciality + A–Z roster.
 */
export function getFacilityUnitDoctors(unit: DirectoryFacility): FacilityUnitDoctor[] {
  const results: FacilityUnitDoctor[] = [];
  const seenNames = new Set<string>();
  const unitKey = normalizeKey(unit.name);
  const cityKey = normalizeKey(unit.city);

  const addDoctor = (doc: Omit<FacilityUnitDoctor, "letter">) => {
    if (!doc.image || results.length >= MAX_UNIT_ROSTER) return;
    const key = normalizeKey(doc.name);
    if (!key || seenNames.has(key)) return;
    seenNames.add(key);
    results.push({
      ...doc,
      letter: extractSortLetter(doc.name),
    });
  };

  // 1. Verified captured clinician profiles directly affiliated with this unit
  for (const profile of capturedDoctorProfiles) {
    if (!profile.overview.image) continue;
    const matchesUnit = profile.overview.locations.some(
      (loc) => loc.id === unit.id || normalizeKey(loc.name) === unitKey
    );
    if (!matchesUnit) continue;

    const specs = cleanSpecialityList(
      profile.overview.mainSpecialties.length
        ? profile.overview.mainSpecialties
        : [profile.overview.designation]
    );
    const profileHref = `/doctors/${profile.slug}`;
    addDoctor({
      id: `captured-${profile.slug}`,
      name: profile.name,
      designation: profile.overview.designation,
      specialities: specs.length ? specs : ["Specialist"],
      primarySpeciality: specs[0] || profile.overview.designation || "Specialist",
      experience: formatExperience(profile.overview.experience),
      degrees: profile.overview.qualifications.join(", ") || undefined,
      hospital: unit.name,
      image: profile.overview.image,
      profileHref,
      bookHref: `${profileHref}#book-appointment-btn`,
    });
  }

  // 2. Unit-sampled & unit-affiliated verified directory clinicians
  const unitSnapshot = design20DirectorySource.units.find(
    (entry) => Number(entry.id) === unit.id || normalizeKey(entry.name) === unitKey
  );
  const sampledIds = new Set(unitSnapshot?.sampledDoctorIds ?? []);

  const unitDesign20 = design20Directory.filter((doc) => {
    const bareId = doc.id.replace(/^d20-/, "");
    if (sampledIds.has(bareId)) return true;
    return [doc.hospital, ...(doc.hospitals ?? [])].some(
      (hosp) => normalizeKey(hosp) === unitKey
    );
  });

  for (const doc of unitDesign20) {
    if (!doc.img) continue;
    const captured = doc.profileSlug ? getCapturedDoctorProfileBySlug(doc.profileSlug) : null;
    const rawSource = design20DirectorySource.doctors.find(
      (entry) => `d20-${entry.id}` === doc.id
    );
    const portrait =
      captured?.overview.image ||
      (rawSource?.imagePath?.includes("-profile.") ? rawSource.imagePath : doc.img);
    const specs = cleanSpecialityList(
      rawSource?.specialties?.length ? rawSource.specialties : [doc.speciality]
    );
    const slug = doc.profileSlug || doc.id;
    const profileHref = `/doctors/${slug}`;

    addDoctor({
      id: doc.id,
      name: doc.name,
      designation: doc.designation,
      specialities: specs.length ? specs : ["Specialist"],
      primarySpeciality: specs[0] || doc.designation || "Specialist",
      experience: formatExperience(captured?.overview.experience || rawSource?.experienceLabel || doc.experience),
      degrees: doc.degrees || undefined,
      hospital: unit.name,
      image: portrait,
      profileHref,
      bookHref: `${profileHref}#book-appointment-btn`,
    });
  }

  // 3. Direct hospital match in shared doctorsData
  for (const doc of doctorsData) {
    if (!doc.photo) continue;
    const hospKey = normalizeKey(doc.hospital);
    if (hospKey !== unitKey && !hospKey.includes(unitKey) && !unitKey.includes(hospKey)) {
      continue;
    }
    const specs = cleanSpecialityList([doc.speciality]);
    const slug = toSlug(doc.name);
    const profileHref = `/doctors/${slug}`;
    addDoctor({
      id: `shared-${slug}`,
      name: doc.name,
      specialities: specs.length ? specs : ["Specialist"],
      primarySpeciality: specs[0] || "Specialist",
      hospital: unit.name,
      image: doc.photo,
      profileHref,
      bookHref: `${profileHref}#book-appointment-btn`,
    });
  }

  // 4. Regional hospitals/clinics outside Bangalore capture sample:
  //    fill cleanly with clinicians matching the unit's specialities or city.
  if (results.length < MIN_UNIT_ROSTER) {
    const unitSpecTerms = unit.specialities
      .map((s) => normalizeKey(s))
      .filter(Boolean);

    const matchesUnitScope = (specText: string, docCity?: string) => {
      if (docCity && normalizeKey(docCity) === cityKey) return true;
      if (!unitSpecTerms.length) return true;
      const specNorm = normalizeKey(specText);
      return unitSpecTerms.some(
        (term) =>
          specNorm.includes(term) ||
          term.includes(specNorm) ||
          term.split(" ").some((word) => word.length > 4 && specNorm.includes(word))
      );
    };

    const fallbackPool = design20Directory.filter(
      (doc) => Boolean(doc.img) && matchesUnitScope(doc.speciality, doc.city)
    );

    for (const doc of fallbackPool) {
      if (results.length >= 12) break;
      const captured = doc.profileSlug ? getCapturedDoctorProfileBySlug(doc.profileSlug) : null;
      const rawSource = design20DirectorySource.doctors.find(
        (entry) => `d20-${entry.id}` === doc.id
      );
      const portrait =
        captured?.overview.image ||
        (rawSource?.imagePath?.includes("-profile.") ? rawSource.imagePath : doc.img);
      const specs = cleanSpecialityList(
        rawSource?.specialties?.length ? rawSource.specialties : [doc.speciality]
      );
      const slug = doc.profileSlug || doc.id;
      const profileHref = `/doctors/${slug}`;

      addDoctor({
        id: `unit-${doc.id}`,
        name: doc.name,
        designation: doc.designation,
        specialities: specs.length ? specs : ["Specialist"],
        primarySpeciality: specs[0] || "Specialist",
        experience: formatExperience(captured?.overview.experience || rawSource?.experienceLabel || doc.experience),
        degrees: doc.degrees || undefined,
        hospital: unit.name,
        image: portrait,
        profileHref,
        bookHref: `${profileHref}#book-appointment-btn`,
      });
    }
  }

  return results;
}
