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
  /** Programme brochure/PDF hosted by the live site. Absent when none is published. */
  pdfUrl?: string;
  /** Longer description paragraphs shown on the programme detail page. */
  details?: string[];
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
    pdfUrl: "https://stgaccinwbsprdlrs02.blob.core.windows.net/corporatewebsite/academic-program-courses/January2024/DurgeoRv8im5ozVzcMQX.pdf",
    details: [
      "The NBE \u2013 DNB programme is a three-year postgraduate residency run at Narayana Health teaching hospitals. Trainees work alongside senior consultants, take part in ward rounds, procedures and emergency care, and build their skills through supervised clinical practice.",
      "Learning is structured around regular academic sessions, case discussions, journal clubs and a logbook that records every procedure and clinical exposure. Progress is reviewed throughout the programme and leads up to the NBE examinations.",
      "Candidates should hold an MBBS degree. The attached document lists the medical courses, seats and eligibility.",
    ],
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
    pdfUrl: "https://stgaccinwbsprdlrs02.blob.core.windows.net/corporatewebsite/academic-program-courses/January2024/tIr2A9J6KCxCzCEVhM7e.pdf",
    details: [
      "The NBE Fellowship Program offers super-speciality training for doctors who have completed their MD, MS or DNB. Trainees gain high-volume exposure to complex cases across our cardiac, neuro, renal and oncology units.",
      "Each trainee is guided by a senior faculty member and takes graded responsibility for patient care, procedures and research as the programme advances.",
      "The attached document gives details of the fellowship programmes, eligibility and how to apply.",
    ],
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
    pdfUrl: "https://stgaccinwbsprdlrs02.blob.core.windows.net/corporatewebsite/academic-program-courses/January2024/tIr2A9J6KCxCzCEVhM7e.pdf",
    details: [
      "This fellowship is designed for international doctors who want focused training in critical care medicine at Narayana Health. Fellows work in our intensive care units, managing complex and high-acuity patients under the supervision of senior intensivists.",
      "The programme combines bedside practice, procedural training, protocol-based care and academic teaching. Fellows are expected to take part in clinical audits and case presentations.",
      "Foreign nationals should review the eligibility criteria and application process in the attached document.",
    ],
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
    pdfUrl: "https://stgaccinwbsprdlrs02.blob.core.windows.net/corporatewebsite/academic-program-courses/January2024/tIr2A9J6KCxCzCEVhM7e.pdf",
    details: [
      "The Pediatric Cardiology Fellowship is open to international doctors who want advanced training in the diagnosis and treatment of heart conditions in children and newborns.",
      "Fellows rotate through outpatient clinics, the paediatric cardiac ICU, the echocardiography laboratory and the catheterisation laboratory, working closely with paediatric cardiologists and cardiac surgeons.",
      "The attached document describes the programme, eligibility for foreign nationals and the application process.",
    ],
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
    pdfUrl: "https://stgaccinwbsprdlrs02.blob.core.windows.net/corporatewebsite/academic-program-courses/September2024/ptiNDfStIjYbHgIQWzTv.pdf",
    details: [
      "This one-year fellowship trains radiologists and clinicians in cardiothoracic imaging, including cardiac CT, cardiac MRI and chest imaging, with a strong research component.",
      "Fellows report studies under supervision, take part in multidisciplinary heart-team meetings, and carry out research projects that can lead to publications and presentations.",
      "The attached document sets out eligibility, the selection process and how to apply.",
    ],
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
    pdfUrl: "https://stgaccinwbsprdlrs02.blob.core.windows.net/corporatewebsite/academic-program-courses/January2024/TTfmfoJXGIUIrX2P30mq.pdf",
    details: [
      "Our paramedical programmes train the technologists who run diagnostic and procedure suites, such as cardiac perfusion, cath lab, anaesthesia and OT, dialysis, laboratory and imaging technology.",
      "Students learn in live clinical settings, combining classroom teaching with hands-on postings at our hospitals.",
      "The attached course list gives the available courses, duration and eligibility.",
    ],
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
    pdfUrl: "https://stgaccinwbsprdlrs02.blob.core.windows.net/corporatewebsite/academic-program-courses/January2024/dt1lVdOVZI7b10Rf6AKS.pdf",
    details: [
      "The management courses prepare graduates for roles in hospital and healthcare administration, covering operations, quality, finance and patient experience.",
      "Learners are exposed to the day-to-day working of a large hospital network and learn from experienced healthcare leaders.",
      "The attached course list gives the available courses, duration and eligibility.",
    ],
  },
];
