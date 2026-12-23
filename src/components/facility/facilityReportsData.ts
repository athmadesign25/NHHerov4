import type { DirectoryFacility } from "@/app/hospitals-clinics/facilities";
import type { FacilityProfile } from "./profileTypes";

export type FacilityReportKind = "annual-report" | "biomedical-waste-report";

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

export function isFacilityReportKind(value: string): value is FacilityReportKind {
  return value === "annual-report" || value === "biomedical-waste-report";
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
