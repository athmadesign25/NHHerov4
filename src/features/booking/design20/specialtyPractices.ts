import type { AppointmentSelection } from "../design7/model";

import { design20DirectorySource } from "@/features/search/design20DirectoryData";
import { design20FeaturedClinicalSource } from "@/features/search/design20FeaturedClinicalMetadata";

type Practices = Readonly<Record<string, readonly string[]>>;

// Booking simulation only. The directory provides specialties and locations
// separately, so never infer specialty affiliations from their order.
const mazumdarShaw = "Mazumdar Shaw Medical Centre, Bangalore";
const nicsBangalore = "Narayana Institute of Cardiac Sciences, Bangalore";
const hsrHospital = "Narayana Multispeciality Hospital, HSR Bangalore";
const previewPractices: Partial<Record<string, Practices>> = {
  // Cardiac search showcase doctors (#1 Dr. Devi Prasad Shetty & #3 Dr. Ananya Rao)
  "dr-1": {
    "Adult Cardiac Surgery": [
      nicsBangalore,
      mazumdarShaw,
      "Narayana Multispeciality Clinic, Electronic City",
    ],
    "Paediatric & Congenital Heart Surgery": [
      nicsBangalore,
      mazumdarShaw,
    ],
  },
  "d20-search-ananya-rao": {
    "Clinical Cardiology": [
      hsrHospital,
      "Narayana Clinic, HSR Layout",
      "Narayana Clinic, Harlur Road",
    ],
    "Preventive Cardiology & Heart Failure": [
      hsrHospital,
      "Narayana Multispeciality Clinic, Electronic City",
    ],
  },
  "d20-dr-akash-j": {
    "Interventional Neurology": [mazumdarShaw],
    Neurology: ["Narayana Clinic, Chandapura", "Narayana Clinic, Electronic City"],
  },
  "d20-dr-akhila-vasanth-hassan": {
    "Paediatric Nephrology": [mazumdarShaw],
    "Transplant Nephrology": [mazumdarShaw],
  },
  "d20-dr-akshay-nayak": {
    "Orthopaedic Surgery": [mazumdarShaw, "Narayana Clinic, Sarjapur", "Narayana Clinic, Manipal County"],
    "Joint Replacement": [mazumdarShaw, "Narayana Clinic, HSR Layout"],
  },
  "d20-dr-anirudh-j-shetty": {
    Endocrinology: [
      "Narayana Multispeciality Hospital, HSR Bangalore",
      "Narayana Clinic, Manipal County",
      "Narayana Clinic, HSR Layout",
    ],
    "Diabetes & Metabolic Medicine": ["Narayana Institute of Cardiac Sciences, Bangalore"],
  },
};

export function specialtyPractices(doctorId: string) {
  return Object.hasOwn(previewPractices, doctorId) ? previewPractices[doctorId] : undefined;
}

// A doctor-level specialty list does not establish which hospital offers each specialty.
const directoryChoices = new Map<string, readonly string[]>();
for (const doctor of design20DirectorySource.doctors) {
  if (doctor.specialties.length > 1) directoryChoices.set(`d20-${doctor.id}`, doctor.specialties);
}
for (const [id, doctor] of Object.entries(design20FeaturedClinicalSource)) {
  if (doctor.specialties.length > 1) directoryChoices.set(id, doctor.specialties);
}

export function bookingSpecialties(doctorId: string): readonly string[] {
  const practices = specialtyPractices(doctorId);
  return practices ? Object.keys(practices) : directoryChoices.get(doctorId) ?? [];
}

/** A hospital-entry choice wins over conflicting discovery filters. */
export function resolvePractice(practices: Practices, specialtyFilters: readonly string[], hospital: string, video = false) {
  const specialties = Object.keys(practices);
  const atHospital = specialties.filter(name => practices[name].includes(hospital));
  const eligible = atHospital.length ? atHospital : specialties;
  const matches = eligible.filter(name => specialtyFilters.includes(name));
  const specialty = matches.length === 1 ? matches[0] : eligible.length === 1 ? eligible[0] : undefined;
  const hospitals = specialty ? practices[specialty] : [];
  const defaultHospital = hospitals.length === 1 || video ? hospitals[0] : undefined;
  return { specialty, hospital: atHospital.length ? hospital : defaultHospital ?? "" };
}

export function hasBookablePractice(selection: AppointmentSelection) {
  const practices = specialtyPractices(selection.doctorId);
  return practices
    ? !!selection.specialty && Object.hasOwn(practices, selection.specialty) && practices[selection.specialty].includes(selection.hospital)
    : (selection.specialty === undefined || bookingSpecialties(selection.doctorId).includes(selection.specialty)) && (selection.mode === "video" || Boolean(selection.hospital));
}
