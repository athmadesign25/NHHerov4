import type { AppointmentSelection } from "../design7/model";

type Practices = Readonly<Record<string, readonly string[]>>;

// Booking simulation only. The directory provides specialties and locations
// separately, so never infer specialty affiliations from their order.
const mazumdarShaw = "Mazumdar Shaw Medical Centre, Bangalore";
const previewPractices: Partial<Record<string, Practices>> = {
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
    : selection.specialty === undefined && (selection.mode === "video" || Boolean(selection.hospital));
}
