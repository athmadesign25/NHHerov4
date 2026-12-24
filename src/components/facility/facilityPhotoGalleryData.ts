import type { DirectoryFacility } from "@/app/hospitals-clinics/facilities";
import type { PhotoBatchItem } from "@/components/ui/PhotoBatchGallery";
import type { FacilityProfile } from "./profileTypes";

const UNIT_VIEW_CAPTIONS = [
  "Hospital facade and main patient arrival zone",
  "Outpatient consultation suites and patient reception",
  "Dedicated clinical care corridor and nursing station",
  "Diagnostics, imaging, and rapid triage wing",
  "Modern inpatient recovery and family waiting area",
  "Specialised clinical infrastructure and support wing",
];

interface ClinicalPhotoSpec {
  src: string;
  caption: string;
  area: string;
}

const HOSPITAL_INFRASTRUCTURE_POOL: ClinicalPhotoSpec[] = [
  {
    src: "/images/clinical-library/nh-palette/cards/surgery.webp",
    caption: "Modular operating theatres equipped for complex multi-speciality procedures.",
    area: "Surgical Suites",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/robotics.webp",
    caption: "Robotic-assisted surgical platform supporting minimally invasive precision care.",
    area: "Advanced Technology",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/mri.webp",
    caption: "High-field 3T MRI and digital radiology suite for rapid diagnostic turnaround.",
    area: "Radiology & Imaging",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/diagnostics.webp",
    caption: "NABL-accredited automated clinical pathology and molecular diagnostics lab.",
    area: "Diagnostics Lab",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/ecg.webp",
    caption: "Non-invasive cardiology diagnostics including 12-lead ECG and stress evaluation.",
    area: "Cardiac Diagnostics",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/echo.webp",
    caption: "High-resolution echocardiography and vascular ultrasound evaluation bay.",
    area: "Imaging Bay",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/dialysis.webp",
    caption: "Dedicated renal care and haemodialysis bays with continuous bedside monitoring.",
    area: "Renal Care Unit",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/maternity.webp",
    caption: "Family-centred maternity, obstetrics, and newborn care suites.",
    area: "Mother & Child",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/rehab.webp",
    caption: "In-house physiotherapy and post-operative rehabilitation centre.",
    area: "Rehabilitation",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/infusion.webp",
    caption: "Daycare infusion and dedicated medical oncology treatment chairs.",
    area: "Daycare & Oncology",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/procedures.webp",
    caption: "24×7 emergency medicine triage and critical stabilisation bays.",
    area: "Emergency Care",
  },
  {
    src: "/images/news-media/caregiver-conversation.webp",
    caption: "Private family counselling rooms for unhurried clinician consultations.",
    area: "Patient Support",
  },
];

const CLINIC_INFRASTRUCTURE_POOL: ClinicalPhotoSpec[] = [
  {
    src: "/images/clinical-library/nh-palette/cards/diagnostics.webp",
    caption: "Same-day outpatient pathology, sample collection, and preventive checkup lab.",
    area: "Diagnostics",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/ecg.webp",
    caption: "Point-of-care 12-lead ECG and preventive cardiac screening bay.",
    area: "Cardiac Screening",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/blood-sample.webp",
    caption: "Gentle, rapid phlebotomy and digital lab reporting desk.",
    area: "Lab Collection",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/pediatric.webp",
    caption: "Child-friendly paediatric consultation and immunisation suite.",
    area: "Paediatrics",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/maternity.webp",
    caption: "Antenatal wellness and women’s specialist outpatient consultations.",
    area: "Women’s Care",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/oral-care.webp",
    caption: "Modern preventive dentistry and oral hygiene treatment chair.",
    area: "Dental Care",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/eyes.webp",
    caption: "Outpatient ophthalmology, refraction, and routine vision assessment.",
    area: "Eye Care",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/rehab.webp",
    caption: "Guided outpatient physiotherapy and musculoskeletal recovery bay.",
    area: "Physiotherapy",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/ent.webp",
    caption: "Dedicated ENT diagnostic and hearing evaluation consultation room.",
    area: "ENT Care",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/nutrition.webp",
    caption: "Preventive lifestyle, diabetes, and clinical nutrition counselling.",
    area: "Preventive Care",
  },
  {
    src: "/images/news-media/caregiver-conversation.webp",
    caption: "Seamless specialist referrals and continuity of care with Narayana hospitals.",
    area: "Care Navigation",
  },
  {
    src: "/images/clinical-library/nh-palette/cards/community.webp",
    caption: "Neighbourhood family wellness and annual health checkup coordination.",
    area: "Family Care",
  },
];

const TARGET_GALLERY_COUNT = 12;

export function buildFacilityPhotoGallery(
  unit: DirectoryFacility,
  profile: FacilityProfile,
  heroPhotos: string[],
): PhotoBatchItem[] {
  const seen = new Set<string>();
  const items: PhotoBatchItem[] = [];

  const unitPhotos = [...heroPhotos, ...(profile.gallery ?? []), unit.image].filter(Boolean);
  unitPhotos.forEach((src, index) => {
    if (seen.has(src)) return;
    seen.add(src);
    const viewLabel = UNIT_VIEW_CAPTIONS[index % UNIT_VIEW_CAPTIONS.length];
    items.push({
      id: `facility-${unit.id}-unit-${items.length}`,
      src,
      caption: `${unit.name} — ${viewLabel}.`,
      meta: `${unit.city} · ${unit.type === "clinic" ? "Clinic Campus" : "Hospital Campus"}`,
      albumTitle: unit.name,
    });
  });

  const pool =
    unit.type === "clinic" ? CLINIC_INFRASTRUCTURE_POOL : HOSPITAL_INFRASTRUCTURE_POOL;
  for (const spec of pool) {
    if (items.length >= TARGET_GALLERY_COUNT) break;
    if (seen.has(spec.src)) continue;
    seen.add(spec.src);
    items.push({
      id: `facility-${unit.id}-infra-${items.length}`,
      src: spec.src,
      caption: spec.caption,
      meta: `${unit.name} · ${spec.area}`,
      albumTitle: unit.name,
    });
  }

  return items;
}
