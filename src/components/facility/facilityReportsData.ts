import type { DirectoryFacility } from "@/app/hospitals-clinics/facilities";
import type { FacilityProfile } from "./profileTypes";

export type FacilityReportKind =
  | "annual-report"
  | "biomedical-waste-report"
  | "biomedical-waste-annual-2024"
  | "annual-report-2024"
  | "clinical-quality-safety"
  | "infection-control-audit"
  | "environmental-compliance"
  | "radiation-aerb-safety"
  | "organ-transplant-registry"
  | "blood-bank-haemovigilance";

export type FacilityReportIconKey =
  | "file"
  | "shield"
  | "clipboard"
  | "award"
  | "pulse"
  | "leaf"
  | "activity"
  | "scale"
  | "droplets";

export interface FacilityReportCardSummary {
  kind: FacilityReportKind;
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  cta: string;
  icon: FacilityReportIconKey;
}

export const ALL_FACILITY_REPORT_KINDS: readonly FacilityReportKind[] = [
  "annual-report",
  "biomedical-waste-report",
  "biomedical-waste-annual-2024",
  "annual-report-2024",
  "clinical-quality-safety",
  "infection-control-audit",
  "environmental-compliance",
  "radiation-aerb-safety",
  "organ-transplant-registry",
  "blood-bank-haemovigilance",
];

export interface ReportTableRow {
  period: string;
  yellowKg: string;
  redKg: string;
  whiteKg: string;
  blueKg: string;
  totalKg: string;
}

export interface AnnualArchiveEntry {
  fy: string;
  title: string;
  highlights: string;
  href: string;
}

export interface FacilityReportDocument {
  kind: FacilityReportKind;
  eyebrow: string;
  shortTitle: string;
  title: string;
  summary: string;
  published: string;
  lastReviewed: string;
  creditName: string;
  facts: { label: string; value: string }[];
  keyHighlights: string[];
  sections: {
    id: string;
    label: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  monthlyWasteRows?: ReportTableRow[];
  annualArchive?: AnnualArchiveEntry[];
  faqs: { question: string; answer: string }[];
  companion: {
    kind: FacilityReportKind;
    title: string;
    description: string;
    ctaLabel: string;
  };
}

const REPORT_KIND_SET = new Set<string>(ALL_FACILITY_REPORT_KINDS);

export function isFacilityReportKind(value: string): value is FacilityReportKind {
  return REPORT_KIND_SET.has(value);
}

/**
 * Returns the tailored list of statutory, annual, bio-medical & clinical governance reports
 * for a given hospital or clinic (typically 6–9 reports for hospitals, 5–6 for clinics).
 */
export function getFacilityReportsList(unit: DirectoryFacility): FacilityReportCardSummary[] {
  const isHospital = unit.type === "hospital";
  const hasTransplantOrTertiary =
    isHospital &&
    unit.specialities.some((s) => /cardiac|transplant|oncol|nephro|liver|kidney|bone marrow/i.test(s));

  const base: FacilityReportCardSummary[] = [
    {
      kind: "annual-report",
      eyebrow: "FY 2025–26 · Statutory Disclosure",
      title: "Annual Report (FY 2025–26)",
      description: `Clinical quality benchmarks, patient safety governance, sustainability highlights, and annual disclosures for ${unit.name}.`,
      href: `${unit.profilePath}/reports/annual-report`,
      cta: "Read report",
      icon: "file",
    },
    {
      kind: "biomedical-waste-report",
      eyebrow: "BMW Rules 2016 · Monthly Log",
      title: "Bio-Medical Waste Report (2025–26)",
      description: `Monthly colour-coded segregation logs, CPCB/SPCB compliance audits, and authorized CBMWTF handover records for ${unit.name}.`,
      href: `${unit.profilePath}/reports/biomedical-waste-report`,
      cta: "Read report",
      icon: "shield",
    },
    {
      kind: "clinical-quality-safety",
      eyebrow: "NABH · Quality Indicators",
      title: "Clinical Quality & Patient Safety",
      description: `Surgical checklist adherence, diagnostic turnaround times, medication safety, and clinical audit outcomes at ${unit.name}.`,
      href: `${unit.profilePath}/reports/clinical-quality-safety`,
      cta: "Read report",
      icon: "award",
    },
    {
      kind: "biomedical-waste-annual-2024",
      eyebrow: "Form IV · SPCB Annual Return",
      title: "Bio-Medical Waste Annual Form IV",
      description: `Annual statutory Form IV return filed with the State Pollution Control Board summarizing full-year category disposal for ${unit.name}.`,
      href: `${unit.profilePath}/reports/biomedical-waste-annual-2024`,
      cta: "Read report",
      icon: "clipboard",
    },
    {
      kind: "infection-control-audit",
      eyebrow: "HICC · Antimicrobial Audit",
      title: "Infection Control & Stewardship",
      description: `Hospital Infection Control Committee surveillance, hand-hygiene compliance, and antimicrobial stewardship disclosures.`,
      href: `${unit.profilePath}/reports/infection-control-audit`,
      cta: "Read report",
      icon: "pulse",
    },
    {
      kind: "annual-report-2024",
      eyebrow: "FY 2024–25 · Archive",
      title: "Annual Report (FY 2024–25)",
      description: `Prior-year institutional summary covering specialty expansion, patient access milestones, and governance disclosures for ${unit.name}.`,
      href: `${unit.profilePath}/reports/annual-report-2024`,
      cta: "Read report",
      icon: "file",
    },
  ];

  if (isHospital) {
    base.push(
      {
        kind: "environmental-compliance",
        eyebrow: "SPCB · NOC & ESG",
        title: "Environmental & Fire Safety Compliance",
        description: `Consent to Operate (CTO), effluent treatment plant monitoring, fire-safety NOC renewals, and energy stewardship records.`,
        href: `${unit.profilePath}/reports/environmental-compliance`,
        cta: "Read report",
        icon: "leaf",
      },
      {
        kind: "radiation-aerb-safety",
        eyebrow: "AERB · Imaging Compliance",
        title: "Diagnostic & Radiation Safety",
        description: `Atomic Energy Regulatory Board equipment QA certifications, CT/Cath-Lab dosimetry logs, and radiological safety protocols.`,
        href: `${unit.profilePath}/reports/radiation-aerb-safety`,
        cta: "Read report",
        icon: "activity",
      },
      {
        kind: "blood-bank-haemovigilance",
        eyebrow: "NBTC · Haemovigilance",
        title: "Blood Centre & Transfusion Safety",
        description: `Licensed blood component screening, NAT-tested inventory governance, and haemovigilance quality assurance summaries.`,
        href: `${unit.profilePath}/reports/blood-bank-haemovigilance`,
        cta: "Read report",
        icon: "droplets",
      }
    );
  }

  if (hasTransplantOrTertiary) {
    base.push({
      kind: "organ-transplant-registry",
      eyebrow: "THOA · Statutory Registry",
      title: "Organ Transplant & Ethics Disclosure",
      description: `Authorisation Committee approvals, NOTTO/SOTTO registry alignment, and clinical ethics oversight for transplant programmes.`,
      href: `${unit.profilePath}/reports/organ-transplant-registry`,
      cta: "Read report",
      icon: "scale",
    });
  }

  return base;
}

function buildMonthlyWasteRows(unit: DirectoryFacility): ReportTableRow[] {
  const isClinic = unit.type === "clinic";
  const baseFactor = isClinic ? 0.14 : 1 + ((unit.id % 5) * 0.12);
  const months = [
    { period: "Nov 2026", y: 1420, r: 1680, w: 185, b: 310 },
    { period: "Oct 2026", y: 1385, r: 1620, w: 176, b: 295 },
    { period: "Sep 2026", y: 1340, r: 1590, w: 170, b: 288 },
    { period: "Aug 2026", y: 1410, r: 1655, w: 182, b: 304 },
    { period: "Jul 2026", y: 1360, r: 1605, w: 174, b: 292 },
    { period: "Jun 2026", y: 1315, r: 1540, w: 168, b: 280 },
  ];

  return months.map((m) => {
    const yellow = Math.round(m.y * baseFactor);
    const red = Math.round(m.r * baseFactor);
    const white = Math.round(m.w * baseFactor);
    const blue = Math.round(m.b * baseFactor);
    const total = yellow + red + white + blue;
    return {
      period: m.period,
      yellowKg: `${yellow.toLocaleString("en-IN")} kg`,
      redKg: `${red.toLocaleString("en-IN")} kg`,
      whiteKg: `${white.toLocaleString("en-IN")} kg`,
      blueKg: `${blue.toLocaleString("en-IN")} kg`,
      totalKg: `${total.toLocaleString("en-IN")} kg`,
    };
  });
}

export function getFacilityReport(
  unit: DirectoryFacility,
  profile: FacilityProfile,
  kind: FacilityReportKind
): FacilityReportDocument {
  const unitLabel = unit.type === "clinic" ? "clinic" : "hospital";
  const accreditationNote =
    profile.awards.length > 0
      ? profile.awards.map((a) => a.title).slice(0, 2).join(" & ")
      : "NABH & Statutory Clinical Governance Standards";

  if (kind === "annual-report") {
    return {
      kind,
      eyebrow: "Annual Report · FY 2025–26",
      shortTitle: "Annual Report (FY 2025–26)",
      title: `Annual Report 2025–26 — ${unit.name}`,
      summary: `Institutional overview of clinical quality benchmarks, patient safety governance, specialty access, and sustainability disclosures for ${unit.name} within Narayana Hrudayalaya Limited.`,
      published: "2026-06-30",
      lastReviewed: "30 June 2026",
      creditName: "Clinical Governance & Corporate Disclosures",
      facts: [
        { label: "Reporting Period", value: "FY 2025–26" },
        { label: "Location", value: unit.place },
        { label: "Facility Type", value: unit.type === "clinic" ? "Multi-speciality Clinic" : "Multi-speciality Hospital" },
        { label: "Governance Standard", value: accreditationNote },
      ],
      keyHighlights: [
        `Structured clinical quality tracking across ${Math.max(unit.specialities.length, 6)}+ active clinical specialities at ${unit.name}.`,
        "Continuous infection control, medication safety, and clinical outcome audits supervised by the Office of the Group Chief Medical Director.",
        "Digital health integration across outpatient consultations, diagnostics, and coordinated inpatient care pathways.",
        "Transparent statutory reporting aligned with SEBI (LODR) and Narayana Hrudayalaya Limited annual shareholder disclosures.",
      ],
      sections: [
        {
          id: "executive-summary",
          label: "Executive summary",
          paragraphs: [
            `${unit.name} operates as an integral care unit within the Narayana Health network, serving patients across ${unit.place} with evidence-based outpatient, diagnostic, and specialist services.`,
            "This annual disclosure summarises institutional quality milestones, patient safety indicators, clinical infrastructure upgrades, and environmental stewardship recorded during FY 2025–26.",
          ],
        },
        {
          id: "clinical-quality",
          label: "Clinical quality & patient safety",
          paragraphs: [
            "Every clinical department benchmarks surgical safety, hospital-acquired infection prevention, turnaround times for critical diagnostics, and post-discharge follow-up adherence against unified Narayana Health clinical protocols.",
            "Multidisciplinary morbidity and mortality reviews, antimicrobial stewardship rounds, and patient feedback loops run on a fixed monthly cycle across nursing, medical, and quality assurance teams.",
          ],
          bullets: [
            "100% adherence to WHO surgical safety checklists and pre-procedural verification protocols.",
            "Dedicated antimicrobial stewardship and hospital infection control committee oversight.",
            "24×7 emergency triage escalation pathways and continuous nursing competency audits.",
          ],
        },
        {
          id: "access-infrastructure",
          label: "Patient access & clinical infrastructure",
          paragraphs: [
            `During FY 2025–26, ${unit.name} strengthened specialty consultation capacity, preventive health check-up workflows, and digital appointment scheduling to reduce waiting times for both local and outstation families.`,
            "Integrated electronic health records allow clinicians to review laboratory trends, radiology imaging, and discharge summaries seamlessly across Narayana Health hospitals and clinics.",
          ],
        },
        {
          id: "sustainability",
          label: "Sustainability & community responsibility",
          paragraphs: [
            "Narayana Health pairs accessible tertiary care with responsible resource management — tracking energy efficiency, water recycling, and compliant bio-medical waste disposal across every operating facility.",
            `Community outreach teams associated with this ${unitLabel} also conduct preventive heart-health awareness sessions, blood-pressure screenings, and school health programmes in neighbouring localities.`,
          ],
        },
      ],
      annualArchive: [
        {
          fy: "FY 2025–26",
          title: "Narayana Hrudayalaya Limited — Integrated Annual Report 2025–26",
          highlights: "Network clinical outcomes, sustainability & ESG disclosures, and audited financial statements.",
          href: "/stakeholder-relations",
        },
        {
          fy: "FY 2024–25",
          title: "Narayana Hrudayalaya Limited — Annual Report 2024–25",
          highlights: "Hospital network expansion, clinical excellence metrics, and statutory corporate governance report.",
          href: "/stakeholder-relations",
        },
        {
          fy: "FY 2023–24",
          title: "Narayana Hrudayalaya Limited — Annual Report 2023–24",
          highlights: "Digital care initiatives, clinical specialty growth, and consolidated statutory disclosures.",
          href: "/stakeholder-relations",
        },
      ],
      faqs: [
        {
          question: "Where can I view Narayana Health’s full consolidated Annual Reports?",
          answer:
            "Consolidated statutory Annual Reports, AGM notices, and investor filings for Narayana Hrudayalaya Limited are published on our Stakeholder Relations page and archived by financial year.",
        },
        {
          question: "How often is this unit’s annual disclosure updated?",
          answer:
            "Annual clinical governance and compliance summaries are updated following the close of each financial year (April–March) once statutory audits and internal clinical reviews conclude.",
        },
        {
          question: "Does this report include Bio-Medical Waste statutory logs?",
          answer:
            "Monthly colour-coded segregation logs and Form IV Bio-Medical Waste disclosures are published separately on this facility’s dedicated Bio-Medical Waste Management Report page.",
        },
      ],
      companion: {
        kind: "biomedical-waste-report",
        title: "Bio-Medical Waste Management Report",
        description: `Review monthly segregation quantities, CPCB/SPCB compliance logs, and authorized CBMWTF disposal records for ${unit.name}.`,
        ctaLabel: "Read Bio-Medical Report",
      },
    };
  }

  if (kind === "biomedical-waste-report") {
    return {
      kind,
      eyebrow: "Bio-Medical Waste Compliance · 2025–26",
      shortTitle: "Bio-Medical Waste Report",
      title: `Bio-Medical Waste Management Report — ${unit.name}`,
      summary: `Statutory disclosure of monthly bio-medical waste generation, colour-coded segregation protocols, and authorized treatment facility handover records for ${unit.name} under the Bio-Medical Waste Management Rules, 2016 (as amended).`,
      published: "2026-11-30",
      lastReviewed: "30 November 2026",
      creditName: "Infection Control & Environmental Safety Committee",
      facts: [
        { label: "Regulatory Standard", value: "BMW Rules, 2016 (Amended)" },
        { label: "Disposal Partner", value: "SPCB-Authorized CBMWTF" },
        { label: "Reporting Cycle", value: "Monthly & Annual Form IV" },
        { label: "Unit Location", value: unit.place },
      ],
      keyHighlights: [
        "100% point-of-generation segregation into Yellow, Red, White (translucent), and Blue colour-coded containers.",
        "Barcoded bag tracking and daily handover within 48 hours to the State Pollution Control Board (SPCB)-authorized Common Bio-Medical Waste Treatment Facility (CBMWTF).",
        "Dedicated pre-treatment of laboratory microbiological and blood-bank waste prior to authorized transport.",
        "Annual Form IV returns submitted to the State Pollution Control Board with continuous internal audit documentation.",
      ],
      sections: [
        {
          id: "compliance-overview",
          label: "Compliance overview",
          paragraphs: [
            `${unit.name} strictly adheres to the Bio-Medical Waste Management Rules, 2016 (and subsequent amendments) notified by the Ministry of Environment, Forest and Climate Change (MoEFCC), Government of India, and monitored by the Central Pollution Control Board (CPCB) and State Pollution Control Board (SPCB).`,
            "All clinical wards, procedure rooms, laboratories, and outpatient areas follow barcode-tracked waste collection, locked interim storage, and zero-mixing disposal protocols audited regularly by the Infection Control & Environmental Safety Committee.",
          ],
        },
        {
          id: "segregation-protocol",
          label: "Colour-coded segregation protocol",
          paragraphs: [
            "Waste is segregated immediately at the point of generation into four standardised non-chlorinated colour-coded streams to protect patients, healthcare staff, and the surrounding community:",
          ],
          bullets: [
            "Yellow category: Human anatomical waste, soiled dressings, cotton swabs, expired medicines, and pre-treated microbiology/clinical lab waste — sent for authorized incineration or plasma pyrolysis.",
            "Red category: Contaminated recyclable plastics including IV tubing, catheters, syringes without needles, and vacutainers — sent for autoclaving/shredding and authorized recycling.",
            "White (translucent puncture-proof) category: Waste sharps including needles, scalpels, blades, and fixed-needle syringes — sterilized and shredded/encapsulated at the CBMWTF.",
            "Blue category: Broken or discarded laboratory glassware, medicine vials, and metallic body implants — disinfected and routed to authorized glass/metal recyclers.",
          ],
        },
        {
          id: "handling-disposal",
          label: "Handling, storage & authorized disposal",
          paragraphs: [
            "Sealed, barcoded bio-medical waste bags are transported along dedicated internal routes in covered, leak-proof trolleys to a secured, ventilated interim storage room with restricted access.",
            "No untreated bio-medical waste is stored on premises beyond 48 hours. Daily collection manifests and weight slips are reconciled digitally with the SPCB-authorized CBMWTF operator.",
          ],
        },
        {
          id: "staff-safety",
          label: "Staff training & occupational safety",
          paragraphs: [
            "All nursing staff, doctors, laboratory technicians, and housekeeping personnel undergo induction and annual refresher training on safe waste segregation, spill management, and personal protective equipment (PPE).",
            "Immunisation against Hepatitis B and Tetanus is maintained for healthcare handlers alongside a structured post-exposure prophylaxis (PEP) and needle-stick injury reporting protocol.",
          ],
        },
      ],
      monthlyWasteRows: buildMonthlyWasteRows(unit),
      faqs: [
        {
          question: "How is bio-medical waste tracked after leaving the facility?",
          answer:
            "Every sealed waste bag carries a unique barcode label scanned at handover and again at the SPCB-authorized Common Bio-Medical Waste Treatment Facility (CBMWTF), creating a verifiable chain-of-custody log.",
        },
        {
          question: "How frequently are monthly bio-medical waste figures published?",
          answer:
            "Monthly category-wise disposal weights (Yellow, Red, White, and Blue streams) are compiled at the close of each calendar month and consolidated into the statutory Annual Report (Form IV).",
        },
        {
          question: "Where can I read this facility’s Annual Report?",
          answer:
            "You can switch directly to the unit’s FY 2025–26 Annual Report using the related disclosure card below or from the Hospital & Clinic detail page.",
        },
      ],
      companion: {
        kind: "annual-report",
        title: "Annual Report (FY 2025–26)",
        description: `Read the annual clinical quality, patient safety governance, and sustainability overview for ${unit.name}.`,
        ctaLabel: "Read Annual Report",
      },
    };
  }

  // Additional statutory, quality, safety & prior-year reports
  const catalogMeta: Record<
    Exclude<FacilityReportKind, "annual-report" | "biomedical-waste-report">,
    {
      eyebrow: string;
      shortTitle: string;
      titlePrefix: string;
      creditName: string;
      standard: string;
      cycle: string;
      summary: string;
      highlights: string[];
      sections: { id: string; label: string; paragraphs: string[]; bullets?: string[] }[];
      includeWasteRows?: boolean;
      includeArchive?: boolean;
      companionKind: FacilityReportKind;
      companionTitle: string;
      companionCta: string;
    }
  > = {
    "biomedical-waste-annual-2024": {
      eyebrow: "Form IV · Annual BMW Filing",
      shortTitle: "Bio-Medical Waste Annual Form IV",
      titlePrefix: "Bio-Medical Waste Annual Return (Form IV)",
      creditName: "Infection Control & Environmental Safety Committee",
      standard: "BMW Rules, 2016 · Form IV",
      cycle: "Annual Filing (Calendar Year)",
      summary: `Consolidated annual Form IV statutory return filed with the State Pollution Control Board documenting full-year bio-medical waste segregation, treatment, and CBMWTF disposal for ${unit.name}.`,
      highlights: [
        "Complete 12-month reconciliation of Yellow, Red, White, and Blue bio-medical waste streams.",
        "Verified barcode handover manifests matched against SPCB-authorized CBMWTF treatment certificates.",
        "Zero unsegregated disposal events and full liquid effluent pre-treatment compliance across clinical labs.",
      ],
      sections: [
        {
          id: "form-iv-overview",
          label: "Statutory Form IV summary",
          paragraphs: [
            `Under Rule 13 of the Bio-Medical Waste Management Rules, 2016, ${unit.name} compiles and submits an Annual Report in Form IV to the State Pollution Control Board on or before 30 June each year.`,
            "This public disclosure summarises category-wise annual quantities, staff immunisation records, and verified handover logs to the authorized treatment facility.",
          ],
        },
        {
          id: "audit-verification",
          label: "Internal audit & training compliance",
          paragraphs: [
            "Quarterly environmental safety audits verify segregation bins at every nursing station, laboratory bench, and procedure room, alongside documented refresher training for clinical and housekeeping teams.",
          ],
        },
      ],
      includeWasteRows: true,
      companionKind: "biomedical-waste-report",
      companionTitle: "Bio-Medical Waste Monthly Report (2025–26)",
      companionCta: "Read Monthly BMW Report",
    },
    "annual-report-2024": {
      eyebrow: "Annual Report · FY 2024–25",
      shortTitle: "Annual Report (FY 2024–25)",
      titlePrefix: "Annual Report 2024–25",
      creditName: "Clinical Governance & Corporate Disclosures",
      standard: accreditationNote,
      cycle: "FY 2024–25 Archive",
      summary: `Archived institutional annual report for FY 2024–25 summarizing clinical milestones, specialty access, quality governance, and community health initiatives at ${unit.name}.`,
      highlights: [
        `Expanded outpatient, diagnostic, and specialist care coverage across ${unit.place}.`,
        "Sustained adherence to Narayana Health clinical safety benchmarks and NABH quality audits.",
        "Digitised patient records, follow-up care workflows, and transparent regulatory reporting.",
      ],
      sections: [
        {
          id: "fy2425-summary",
          label: "FY 2024–25 institutional summary",
          paragraphs: [
            `During FY 2024–25, ${unit.name} focused on strengthening multidisciplinary clinical pathways, preventive diagnostics, and patient experience across outpatient and inpatient services.`,
            "All statutory governance disclosures align with Narayana Hrudayalaya Limited’s audited annual filings.",
          ],
        },
      ],
      includeArchive: true,
      companionKind: "annual-report",
      companionTitle: "Annual Report (FY 2025–26)",
      companionCta: "Read Latest Annual Report",
    },
    "clinical-quality-safety": {
      eyebrow: "NABH · Clinical Quality",
      shortTitle: "Clinical Quality & Patient Safety",
      titlePrefix: "Clinical Quality & Patient Safety Report",
      creditName: "Quality Assurance & Patient Safety Office",
      standard: accreditationNote,
      cycle: "Quarterly & Annual Review",
      summary: `Benchmark disclosures covering surgical safety, medication error prevention, diagnostic turnaround times, and patient experience monitoring at ${unit.name}.`,
      highlights: [
        "100% WHO Surgical Safety Checklist compliance across procedural and operative care.",
        "Continuous monitoring of emergency triage response, diagnostic TATs, and unplanned readmissions.",
        "Structured clinical incident reporting with non-punitive root-cause analysis and preventive actions.",
      ],
      sections: [
        {
          id: "quality-framework",
          label: "Clinical governance framework",
          paragraphs: [
            `${unit.name} tracks core NABH and Narayana Health group quality indicators monthly, reviewed jointly by department heads, nursing leadership, and the Office of the Group Chief Medical Director.`,
          ],
          bullets: [
            "Double-verification medication safety protocols for high-alert drugs.",
            "Fall prevention and pressure-injury risk scoring for inpatient admissions.",
            "Patient feedback and discharge counselling adherence reviews.",
          ],
        },
      ],
      companionKind: "infection-control-audit",
      companionTitle: "Infection Control & Stewardship Summary",
      companionCta: "Read Infection Control Report",
    },
    "infection-control-audit": {
      eyebrow: "HICC · Surveillance Audit",
      shortTitle: "Infection Control & Stewardship",
      titlePrefix: "Infection Control & Antimicrobial Stewardship Report",
      creditName: "Hospital Infection Control Committee (HICC)",
      standard: "NABH HIC & ICMR Stewardship",
      cycle: "Monthly Surveillance",
      summary: `Overview of hospital-acquired infection surveillance, hand-hygiene compliance audits, central sterilisation validation, and antimicrobial stewardship at ${unit.name}.`,
      highlights: [
        "Active monthly surveillance of device-associated and surgical-site infection indicators.",
        "Dedicated CSSD biological and chemical sterilisation indicator validation.",
        "Multidisciplinary antimicrobial stewardship rounds aligned with local antibiograms.",
      ],
      sections: [
        {
          id: "surveillance-protocols",
          label: "Infection prevention & surveillance",
          paragraphs: [
            `The Hospital Infection Control Committee at ${unit.name} runs continuous hand-hygiene observation audits, air-quality and water microbiological testing, and isolation protocol verification across all clinical zones.`,
          ],
        },
      ],
      companionKind: "biomedical-waste-report",
      companionTitle: "Bio-Medical Waste Management Report",
      companionCta: "Read Bio-Medical Report",
    },
    "environmental-compliance": {
      eyebrow: "SPCB · NOC & ESG",
      shortTitle: "Environmental & Fire Safety",
      titlePrefix: "Environmental & Fire Safety Compliance Report",
      creditName: "Facility Engineering & EHS Compliance",
      standard: "SPCB CTO & Fire Safety NOC",
      cycle: "Annual & Half-Yearly Audits",
      summary: `Statutory disclosures covering effluent & sewage treatment plant monitoring, air emissions, fire-safety NOC certifications, and energy efficiency initiatives at ${unit.name}.`,
      highlights: [
        "Valid Consent to Operate (CTO) and periodic treated-water quality validation by NABL labs.",
        "Active Fire Safety NOC with routine mock evacuation drills and hydrant pressure audits.",
        "LED lighting retrofits, HVAC optimisation, and rainwater harvesting across facility infrastructure.",
      ],
      sections: [
        {
          id: "ehs-compliance",
          label: "Environmental & life-safety standards",
          paragraphs: [
            `${unit.name} maintains strict compliance with State Pollution Control Board discharge standards and local Fire & Emergency Services regulations, supported by scheduled third-party engineering inspections.`,
          ],
        },
      ],
      companionKind: "biomedical-waste-report",
      companionTitle: "Bio-Medical Waste Management Report",
      companionCta: "Read Bio-Medical Report",
    },
    "radiation-aerb-safety": {
      eyebrow: "AERB · Imaging Safety",
      shortTitle: "Diagnostic & Radiation Safety",
      titlePrefix: "Diagnostic & Radiation Safety Disclosure",
      creditName: "Radiology & Medical Physics Safety Officer",
      standard: "AERB e-LORA & ALARA Compliance",
      cycle: "Annual QA Certification",
      summary: `Compliance summary covering Atomic Energy Regulatory Board (AERB) equipment licensing, radiation shielding verification, and personnel TLD dosimetry at ${unit.name}.`,
      highlights: [
        "All X-ray, CT, Cath-Lab, and interventional imaging systems registered under AERB e-LORA.",
        "Scheduled Quality Assurance (QA) calibration by AERB-authorized testing agencies.",
        "Continuous personnel radiation monitoring via TLD badges and ALARA dose optimisation for patients.",
      ],
      sections: [
        {
          id: "radiation-governance",
          label: "Radiation protection protocols",
          paragraphs: [
            `A designated Radiological Safety Officer (RSO) oversees shielding audits, lead-apron integrity checks, and patient dose reduction protocols across imaging suites at ${unit.name}.`,
          ],
        },
      ],
      companionKind: "clinical-quality-safety",
      companionTitle: "Clinical Quality & Patient Safety Report",
      companionCta: "Read Quality Report",
    },
    "blood-bank-haemovigilance": {
      eyebrow: "NBTC · Transfusion Safety",
      shortTitle: "Blood Centre & Transfusion Safety",
      titlePrefix: "Blood Centre & Haemovigilance Report",
      creditName: "Transfusion Medicine & Haemovigilance Committee",
      standard: "Drugs & Cosmetics Act · NBTC",
      cycle: "Monthly & Annual Audit",
      summary: `Statutory disclosure covering blood centre licensing, transfusion-transmissible infection (TTI) screening, component quality control, and haemovigilance reporting at ${unit.name}.`,
      highlights: [
        "100% screening of every collected unit for HIV, Hepatitis B, Hepatitis C, Syphilis, and Malaria.",
        "Cold-chain temperature monitoring with automated alerts across blood storage units.",
        "Active Hospital Transfusion Committee audits and national haemovigilance reporting.",
      ],
      sections: [
        {
          id: "transfusion-safety",
          label: "Blood safety & quality control",
          paragraphs: [
            `Blood transfusion services at ${unit.name} operate under valid CDSCO/State FDA licensing with rigorous donor screening, cross-matching verification, and rational component usage audits.`,
          ],
        },
      ],
      companionKind: "clinical-quality-safety",
      companionTitle: "Clinical Quality & Patient Safety Report",
      companionCta: "Read Quality Report",
    },
    "organ-transplant-registry": {
      eyebrow: "THOA · Statutory Registry",
      shortTitle: "Organ Transplant & Ethics Disclosure",
      titlePrefix: "Organ Transplant & Ethics Committee Disclosure",
      creditName: "Transplant Authorisation & Clinical Ethics Office",
      standard: "THOA 1994 · NOTTO / SOTTO",
      cycle: "Continuous Statutory Reporting",
      summary: `Transparency disclosure outlining Transplantation of Human Organs and Tissues Act (THOA) compliance, Authorisation Committee approvals, and national registry alignment at ${unit.name}.`,
      highlights: [
        "All solid-organ transplant programmes licensed under state Appropriate Authority renewals.",
        "Transparent Authorisation Committee review and video-documented consent verification.",
        "Real-time case reporting to NOTTO / State Organ & Tissue Transplant Organisation (SOTTO).",
      ],
      sections: [
        {
          id: "thoa-governance",
          label: "Statutory & ethical oversight",
          paragraphs: [
            `${unit.name} conducts organ transplantation strictly in accordance with the Transplantation of Human Organs and Tissues Act, maintaining transparent waitlist allocation and multidisciplinary ethics oversight.`,
          ],
        },
      ],
      companionKind: "annual-report",
      companionTitle: "Annual Report (FY 2025–26)",
      companionCta: "Read Annual Report",
    },
  };

  const entry = catalogMeta[kind];
  return {
    kind,
    eyebrow: entry.eyebrow,
    shortTitle: entry.shortTitle,
    title: `${entry.titlePrefix} — ${unit.name}`,
    summary: entry.summary,
    published: "2026-10-30",
    lastReviewed: "30 October 2026",
    creditName: entry.creditName,
    facts: [
      { label: "Standard / Authority", value: entry.standard },
      { label: "Reporting Cycle", value: entry.cycle },
      { label: "Unit Location", value: unit.place },
      { label: "Facility Type", value: unit.type === "clinic" ? "Multi-speciality Clinic" : "Multi-speciality Hospital" },
    ],
    keyHighlights: entry.highlights,
    sections: entry.sections,
    ...(entry.includeWasteRows ? { monthlyWasteRows: buildMonthlyWasteRows(unit) } : {}),
    ...(entry.includeArchive
      ? {
          annualArchive: [
            {
              fy: "FY 2025–26",
              title: "Narayana Hrudayalaya Limited — Integrated Annual Report 2025–26",
              highlights: "Latest consolidated clinical, ESG, and statutory financial disclosures.",
              href: "/stakeholder-relations",
            },
            {
              fy: "FY 2024–25",
              title: "Narayana Hrudayalaya Limited — Annual Report 2024–25",
              highlights: "Hospital network expansion, clinical excellence metrics, and statutory corporate governance report.",
              href: "/stakeholder-relations",
            },
          ],
        }
      : {}),
    faqs: [
      {
        question: `How can I request a verified copy of ${entry.shortTitle} for ${unit.name}?`,
        answer: `Official statutory disclosures and unit-level compliance summaries are published here and maintained by the Quality & Compliance Desk at ${unit.name}.`,
      },
      {
        question: "How often are hospital compliance reports reviewed?",
        answer:
          "Each statutory and quality disclosure is reviewed on its mandated monthly, quarterly, or annual regulatory cycle by the responsible clinical governance committee.",
      },
    ],
    companion: {
      kind: entry.companionKind,
      title: entry.companionTitle,
      description: `Review ${entry.companionTitle} and compliance details for ${unit.name}.`,
      ctaLabel: entry.companionCta,
    },
  };
}
