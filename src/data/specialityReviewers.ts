import type { DoctorReviewer } from "@/components/ui/MedicallyReviewedBand";
import { getSpecialityFeaturedDoctors } from "@/data/specialityFeaturedDoctors";

/**
 * Who clinically reviewed a speciality page, for the Medically Reviewed band.
 *
 * Case 1 (any doctor other than Dr. Uthappa): the band also shows designation and department, unit
 *   or hospital, qualifications and years of experience.
 * Case 2 (Dr. Uthappa): the band shows only "Group Chief Medical Director, Narayana Health".
 *
 * TODO(content): demo assignment. Case 1 reuses each speciality's first featured doctor. Replace with
 * the real reviewer per speciality, and add qualifications where known.
 */
const REVIEW_DATE = "November 2026";

const UTHAPPA: DoctorReviewer = {
  name: "Dr. P. M. Uthappa",
  designation: "Group Chief Medical Director",
  specialty: "Narayana Health",
  image: "/images/leadership/portraits/p-m-uthappa.webp",
  reviewDate: REVIEW_DATE,
  profileHref: "/leadership",
};

/** Specialities reviewed by Dr. Uthappa (Case 2). */
const GROUP_CMD_SLUGS = new Set(["nephrology", "renal-sciences"]);

/** Specialities with a named reviewing doctor (Case 1). */
const DOCTOR_SLUGS = new Set(["cardiology", "oncology", "neurology", "orthopaedics", "ent"]);

export function getSpecialityReviewer(slug: string): DoctorReviewer | undefined {
  if (GROUP_CMD_SLUGS.has(slug)) return UTHAPPA;
  if (!DOCTOR_SLUGS.has(slug)) return undefined;
  const doc = getSpecialityFeaturedDoctors(slug, slug === "cardiology")[0];
  if (!doc) return undefined;
  return {
    name: doc.name,
    designation: doc.designation,
    specialty: doc.speciality,
    unit: doc.hospital,
    experience: doc.experience,
    image: doc.image,
    reviewDate: REVIEW_DATE,
    profileHref: doc.profileSlug ? `/doctors/${doc.profileSlug}` : undefined,
  };
}
