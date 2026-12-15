import { facilities, type DirectoryFacility } from "@/app/hospitals-clinics/facilities";
import emergencyLocations from "@/app/emergency/emergency-locations.json";
import { design20Directory } from "@/features/search/design20Directory";
import { doctorProfilePath } from "@/features/search/doctorProfileUrl";
import { specialityBookingEntry } from "@/features/search/specialityBookingEntry";
import { TREATMENTS_PROCEDURES_DATA, type TreatmentProcedureItem } from "@/data/treatmentsProceduresData";
import { cardiacFaqs } from "@/data/cardiacSciencesData";
import facilityProfiles from "@/data/facilityProfiles.json";
import type { SpecialistCarouselItem } from "@/components/ui/NearbyClinicalCarousels";

/**
 * Speciality-by-location pages, e.g. /bangalore/cardiac-sciences.
 * URL slugs follow the live site; hospitals come from the hospitals & clinics
 * directory, doctors from the doctor directory and treatments from the library.
 */
interface SpecialityLocationConfig {
  slug: string;
  name: string;
  /** Lower-case phrase for running copy: "cardiac care in Bangalore". */
  care: string;
  /** The /specialities/[slug] page and the doctor-search facet. */
  specialitySlug: string;
  treatmentSlugs: readonly string[];
  facilityMatch: RegExp;
  doctorMatch: RegExp;
  video: string;
  /** Generic copy for cities without authored text: what the speciality covers, and who delivers it. */
  services: string;
  team: string;
  faqs?: readonly { question: string; answer: string }[];
}

const CONFIGS: readonly SpecialityLocationConfig[] = [
  { slug: "cardiac-sciences", name: "Cardiac Sciences", care: "cardiac care", specialitySlug: "cardiology",
    treatmentSlugs: ["cardiology"], facilityMatch: /cardi/i, doctorMatch: /cardi|heart/i,
    video: "/Specialities icons/Cardiology.mp4",
    services: "Services range from heart check-ups and cardiac tests to angioplasty, bypass surgery, heart valve procedures, treatment for heart rhythm disorders and emergency care for heart attacks.",
    team: "Cardiologists, cardiac surgeons and critical care teams work together to plan treatment and support recovery through cardiac rehabilitation and follow-up care.", faqs: cardiacFaqs },
  { slug: "neuro-sciences", name: "Neuro Sciences", care: "brain, spine and nerve care", specialitySlug: "neurology",
    treatmentSlugs: ["neurology"], facilityMatch: /neuro/i, doctorMatch: /neuro/i, video: "/Specialities icons/Neurology.mp4",
    services: "Care covers stroke, epilepsy, headaches, movement disorders, brain and spine tumours, and nerve and muscle conditions, from diagnosis and imaging to surgery and rehabilitation.",
    team: "Neurologists, neurosurgeons and neuro-critical care teams work together on each treatment plan, with physiotherapy and follow-up care to support recovery." },
  { slug: "cancer-care", name: "Cancer Care", care: "cancer care", specialitySlug: "oncology",
    treatmentSlugs: ["oncology"], facilityMatch: /cancer|onco/i, doctorMatch: /onco|cancer/i, video: "/Specialities icons/Cancer Care Detail.mp4",
    services: "Services span screening and diagnosis, surgical oncology, chemotherapy, radiation therapy and supportive care for adult and childhood cancers.",
    team: "Medical, surgical and radiation oncologists review each case together in tumour boards, so every patient receives a coordinated treatment plan and follow-up." },
  { slug: "orthopaedics", name: "Orthopaedics", care: "bone and joint care", specialitySlug: "orthopaedics",
    treatmentSlugs: ["orthopaedics"], facilityMatch: /ortho|spine/i, doctorMatch: /ortho|spine/i, video: "/Specialities icons/Orthopedics.mp4",
    services: "Care covers fractures and trauma, sports injuries, arthritis, joint replacement, spine conditions and paediatric orthopaedic problems.",
    team: "Orthopaedic surgeons, physiotherapists and rehabilitation teams work together from diagnosis through surgery to recovery and a return to everyday movement." },
  { slug: "renal-sciences", name: "Renal Sciences", care: "kidney and urinary care", specialitySlug: "nephrology",
    treatmentSlugs: ["nephrology", "urology"], facilityMatch: /renal|nephro|urolog/i, doctorMatch: /nephro|renal|urolog/i, video: "/Specialities icons/Nephrology.mp4",
    services: "Services include treatment for kidney disease, dialysis, kidney stones, prostate and urinary conditions, and kidney transplant evaluation.",
    team: "Nephrologists, urologists and transplant teams work together to plan treatment and support long-term kidney health through regular follow-up." },
  { slug: "gastro-sciences", name: "Gastro Sciences", care: "digestive and liver care", specialitySlug: "gastroenterology",
    treatmentSlugs: ["gastroenterology"], facilityMatch: /gastro|hepat/i, doctorMatch: /gastro|hepat/i, video: "/Specialities icons/Gastroenterology.mp4",
    services: "Care covers acid reflux, liver disease, pancreatic and bowel conditions, endoscopy and minimally invasive gastrointestinal surgery.",
    team: "Gastroenterologists, hepatologists and gastrointestinal surgeons work together to diagnose, treat and follow up each patient, from the first consultation to recovery." },
];

/** Copy from the live page, checked 8 Dec 2026. Other pairs use directory-derived copy until content is written. */
const AUTHORED: Record<string, { summary: string[]; facilitiesIntro: string[]; facilities: string[] }> = {
  "bangalore/cardiac-sciences": {
    summary: [
      "Narayana Health provides comprehensive cardiac care at Narayana Institute of Cardiac Sciences in Narayana Health City, Bommasandra, Bangalore. Services range from heart check-ups and cardiac tests to angioplasty, bypass surgery, heart valve procedures, treatment for heart rhythm disorders, heart transplantation, and emergency care for heart attacks. Cardiologists, cardiac surgeons, and critical care teams work together to plan treatment and support recovery through cardiac rehabilitation and follow-up care.",
      "Narayana Institute of Cardiac Sciences, located in Narayana Health City, Bommasandra, has been caring for patients with heart conditions since 2001. It holds NABH and JCI accreditations and offers NABL- and CAP-accredited laboratory services. Its team includes adult cardiologists, cardiac surgeons, paediatric cardiologists, cardiac anaesthetists, and electrophysiologists.",
    ],
    facilitiesIntro: ["Cardiac care at Narayana Institute of Cardiac Sciences, Bangalore, is supported by 19 operation theatres, 8 cardiac catheterisation laboratories including a hybrid cath lab, more than 240 ICU beds, ECMO, and CT and MRI imaging."],
    facilities: [
      "19 operation theatres for cardiac surgery, including minimally invasive and robot-assisted surgery",
      "8 cardiac catheterisation laboratories, including 1 hybrid cath lab",
      "More than 240 ICU beds across the cardiac care unit (CCU) and intensive care units",
      "More than 580 inpatient beds for cardiac patients",
      "Extracorporeal membrane oxygenation (ECMO)",
      "ECG, 2D echocardiography, treadmill test (TMT), and Holter monitoring",
      "CT coronary angiography, with 256-slice CT and 512-slice dual-source CT",
      "MRI and cardiac MRI (1.5-tesla and 3-tesla)",
      "Cardiac rehabilitation and preventive heart health check-ups",
    ],
  },
};

export interface SpecialityLocationCity { slug: string; city: string }
export interface SpecialityLocationData {
  slug: string;
  name: string;
  care: string;
  specialitySlug: string;
  video: string;
  city: string;
  citySlug: string;
  cities: SpecialityLocationCity[];
  hospitals: DirectoryFacility[];
  clinics: DirectoryFacility[];
  /** Photographs of the local centres, for the About filmstrip. */
  gallery: string[];
  doctors: SpecialistCarouselItem[];
  treatments: TreatmentProcedureItem[];
  summary: string[];
  facilitiesIntro: string[];
  facilities: string[];
  faqs: { question: string; answer: string }[];
  doctorsHref: string;
}

export const citySlug = (city: string) => city.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const offers = (config: SpecialityLocationConfig) => (facility: DirectoryFacility) => facility.specialities.some(name => config.facilityMatch.test(name));
const listNames = (names: string[]) => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

const GALLERY_FRAMES = 8;
const profiles: Record<string, { heroImage?: string; gallery: string[] }> = facilityProfiles;

/** One photograph of each local centre first, then each centre's next view, so the strip shows every centre before repeating one. */
function centreGallery(centres: DirectoryFacility[]) {
  const sets = centres.map(unit => {
    const profile = profiles[unit.id];
    return [...new Set([profile?.heroImage, ...(profile?.gallery ?? []), unit.image].filter((src): src is string => Boolean(src)))];
  });
  const photos: string[] = [];
  for (let round = 0; photos.length < GALLERY_FRAMES && sets.some(set => set.length > round); round++) {
    sets.forEach(set => { if (set[round] && photos.length < GALLERY_FRAMES && !photos.includes(set[round])) photos.push(set[round]); });
  }
  return photos;
}

function citiesFor(config: SpecialityLocationConfig): SpecialityLocationCity[] {
  const names = [...new Set(facilities.filter(offers(config)).map(facility => facility.city))];
  return names.sort((a, b) => a.localeCompare(b)).map(city => ({ slug: citySlug(city), city }));
}

export function specialityLocationParams() {
  return CONFIGS.flatMap(config => citiesFor(config).map(({ slug }) => ({ city: slug, speciality: config.slug })));
}

export function getSpecialityLocation(cityParam: string, specialityParam: string): SpecialityLocationData | undefined {
  const config = CONFIGS.find(item => item.slug === specialityParam);
  if (!config) return undefined;
  const cities = citiesFor(config);
  const city = cities.find(item => item.slug === cityParam)?.city;
  if (!city) return undefined;

  const local = facilities.filter(facility => facility.city === city && offers(config)(facility));
  const hospitals = local.filter(facility => facility.type === "hospital");
  const clinics = local.filter(facility => facility.type === "clinic");
  const doctors = design20Directory
    .filter(doctor => doctor.city === city && config.doctorMatch.test([doctor.speciality, ...(doctor.specialityAliases ?? [])].join(" ")))
    .map(doctor => ({
      name: doctor.name, designation: doctor.designation, speciality: doctor.speciality, experience: doctor.experience,
      hospital: doctor.hospital, image: doctor.img, profileHref: doctorProfilePath(doctor),
    }));
  const treatments = TREATMENTS_PROCEDURES_DATA.filter(item => config.treatmentSlugs.includes(item.specialitySlug) && !item.comparisonOf);

  const authored = AUTHORED[`${citySlug(city)}/${config.slug}`];
  const emergency = emergencyLocations.find(item => item.slug === citySlug(city));
  const centres = [plural(hospitals.length, "hospital"), clinics.length ? plural(clinics.length, "clinic") : ""].filter(Boolean).join(" and ");
  const names = listNames(hospitals.map(facility => facility.name));
  const where = hospitals.length === 1 ? names : hospitals.length ? `its ${hospitals.length} hospitals in ${city}: ${names}` : `${plural(clinics.length, "clinic")} across ${city}`;
  const summary = authored?.summary ?? [
    `Narayana Health provides ${config.care} in ${city} at ${where}. ${config.services}`,
    [
      config.team,
      hospitals.length && clinics.length ? `Consultations are also available at ${plural(clinics.length, "Narayana Health clinic")} across ${city}, closer to where patients live.` : "",
      `To book a consultation, choose a ${config.name.toLowerCase()} specialist below or call 1800 309 0309.`,
    ].filter(Boolean).join(" "),
  ];
  const facilitiesList = authored?.facilities ?? emergency?.facilities ?? [];
  const faqs = [
    { question: `Which Narayana Health hospitals in ${city} offer ${config.care}?`,
      answer: [
        hospitals.length ? `${config.name} services are available at ${listNames(hospitals.map(facility => facility.name))}.` : "",
        clinics.length ? `You can also consult a specialist at ${plural(clinics.length, "Narayana Health clinic")} across ${city}.` : "",
      ].filter(Boolean).join(" ") },
    { question: `How do I book an appointment with a ${config.name.toLowerCase()} specialist in ${city}?`,
      answer: `Choose a doctor on this page and select Book, or call 1800 309 0309. Our team will help you find the right specialist and centre in ${city}.` },
    ...(config.faqs ?? []),
  ];

  return {
    slug: config.slug, name: config.name, care: config.care, specialitySlug: config.specialitySlug, video: config.video,
    city, citySlug: citySlug(city), cities, hospitals, clinics, gallery: centreGallery([...hospitals, ...clinics]), doctors, treatments, summary,
    facilitiesIntro: authored?.facilitiesIntro ?? emergency?.facilitiesIntro ?? [],
    facilities: facilitiesList.map(item => item.trim().replace(/[,.]$/, "")).filter(Boolean),
    faqs, doctorsHref: specialityBookingEntry(config.specialitySlug, city),
  };
}
