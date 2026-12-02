export type AcademicLevel = "DNB" | "DrNB" | "Fellowship" | "Nursing" | "Allied Health" | "Short-term";
export type AcademicLocation = "Bengaluru" | "Kolkata" | "Jaipur" | "Delhi NCR" | "Ahmedabad";

export interface AcademicProgram {
  id: string;
  level: AcademicLevel;
  title: string;
  duration: string;
  audience: string;
  summary: string;
  areas: string[];
  locations: AcademicLocation[];
}

export const ACADEMIC_LEVELS: AcademicLevel[] = ["DNB", "DrNB", "Fellowship", "Nursing", "Allied Health", "Short-term"];

// Programme details are indicative. Confirm durations, intakes and eligibility with the
// academics office before launch.
export const ACADEMIC_PROGRAMS: AcademicProgram[] = [
  {
    id: "dnb-broad",
    level: "DNB",
    title: "NBE – DNB Program",
    duration: "3 years",
    audience: "MBBS graduates",
    summary: "Structured postgraduate residency with supervised clinical practice, academic sessions and logbook-based assessment.",
    areas: ["General Medicine", "General Surgery", "Anaesthesiology", "Paediatrics", "Orthopaedics", "Obstetrics & Gynaecology"],
    locations: ["Bengaluru", "Jaipur"],
  },
  {
    id: "drnb-super",
    level: "DrNB",
    title: "NBE Fellowship Program",
    duration: "3 years",
    audience: "MD / MS / DNB graduates",
    summary: "Super-speciality training with high-volume exposure to complex cases across our cardiac, neuro, renal and oncology units.",
    areas: ["Cardiology", "Cardiothoracic & Vascular Surgery", "Neurosurgery", "Nephrology", "Medical Oncology", "Paediatric Cardiology"],
    locations: ["Bengaluru", "Jaipur"],
  },
  {
    id: "fellowships",
    level: "Fellowship",
    title: "Critical Care Medicine Fellowship Program for Foreign Nationals",
    duration: "1–2 years",
    audience: "Post-MD / MS / DM / MCh",
    summary: "Focused, hands-on fellowships that build procedural depth under senior consultants in a single sub-speciality.",
    areas: ["Interventional Cardiology", "Electrophysiology", "Paediatric Cardiac Surgery", "Critical Care", "Surgical Oncology", "Transplant Medicine"],
    locations: ["Bengaluru"],
  },
  {
    id: "bsc-nursing",
    level: "Nursing",
    title: "Pediatric Cardiology Fellowship Program for Foreign Nationals",
    duration: "4 years",
    audience: "10+2 (Science)",
    summary: "Degree programme combining classroom learning with clinical postings across our teaching hospitals.",
    areas: ["Fundamentals of Nursing", "Medical-Surgical Nursing", "Child Health Nursing", "Community Health Nursing"],
    locations: ["Bengaluru"],
  },
  {
    id: "critical-care-nursing",
    level: "Nursing",
    title: "One Year Cardiothoracic Imaging and Research Fellowship",
    duration: "6–12 months",
    audience: "Registered nurses",
    summary: "Post-registration certificate courses for nurses moving into intensive, cardiac or oncology care.",
    areas: ["Critical Care", "Cardiac Care", "Oncology Nursing", "Operation Theatre Nursing"],
    locations: ["Bengaluru"],
  },
  {
    id: "allied-health",
    level: "Allied Health",
    title: "Paramedical Programs",
    duration: "1–4 years",
    audience: "10+2 (Science) / graduates",
    summary: "Diploma and degree pathways that train the technologists who run our diagnostic and procedure suites.",
    areas: ["Cardiac Perfusion", "Cath Lab Technology", "Anaesthesia & OT Technology", "Dialysis Technology", "Medical Laboratory Technology", "Radiology & Imaging"],
    locations: ["Kolkata", "Jaipur"],
  },
  {
    id: "observership",
    level: "Short-term",
    title: "Management Courses",
    duration: "1–3 months",
    audience: "Doctors, nurses & students",
    summary: "Short clinical attachments for practitioners and trainees who want exposure to our care pathways and technology.",
    areas: ["Clinical Observership", "Procedural Workshops", "Simulation Training", "CME Programmes"],
    locations: ["Kolkata"],
  },
];
