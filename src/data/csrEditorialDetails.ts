import { CSR_EDITORIALS_DATA } from "./csrData";

export interface CsrImpactAllocationRow {
  program: string;
  geography: string;
  verifiedOutcome: string;
  partnershipFocus: string;
}

export interface CsrEditorialSection {
  id: string;
  label: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface CsrEditorialDocument {
  slug: string;
  eyebrow: string;
  shortTitle: string;
  title: string;
  summary: string;
  category: string;
  published: string;
  displayDate: string;
  lastReviewed: string;
  readTime: string;
  creditName: string;
  creditSubtitle: string;
  image: string;
  imageCaption: string;
  facts: { label: string; value: string }[];
  keyHighlights: string[];
  sections: CsrEditorialSection[];
  allocationHeading: string;
  allocationIntro: string;
  allocationRows: CsrImpactAllocationRow[];
  perspectiveQuote: string;
  perspectiveAttribution: string;
  faqs: { question: string; answer: string }[];
}

export const CSR_EDITORIAL_DOCUMENTS: readonly CsrEditorialDocument[] = [
  {
    slug: "sambandh-edition-3",
    eyebrow: "Quarterly Impact Briefing · Edition 3",
    shortTitle: "Sambandh Edition 3",
    title: "Sambandh — CSR Impact & Partnership Report (Edition 3)",
    summary:
      "Inside Narayana Health Foundation’s rural oncology screening expansion under Program H.O.P.E., mobile dental and maternal nutrition outreach, and measurable unit economics built for global philanthropic co-investment.",
    category: "Quarterly Impact Report",
    published: "2026-11-15",
    displayDate: "November 2026",
    lastReviewed: "15 November 2026",
    readTime: "6 min read",
    creditName: "Narayana Hrudayalaya Foundation",
    creditSubtitle: "CSR, ESG & Global Partnerships Desk",
    image: "/images/clinical-library/nh-palette/community.webp",
    imageCaption:
      "Community clinicians and screening teams conducting preventive health outreach across partner panchayats.",
    facts: [
      { label: "Publication Cycle", value: "Q3 FY 2026–27" },
      { label: "Flagship Focus", value: "Rural Oncology & Nutrition" },
      { label: "Audit Framework", value: "Schedule VII · Independent SROI" },
      { label: "Partner Access", value: "Global Grants & Corporate CSR" },
    ],
    keyHighlights: [
      "Program H.O.P.E. scaled mobile mammography, oral cancer, and cervical screening across 14 rural districts with direct tertiary hospital referral links.",
      "Every early-stage detection is backed by end-to-end diagnostic confirmation and zero-out-of-pocket surgical care for economically vulnerable families.",
      "Mobile dental and maternal nutrition clinics reached 48,000+ rural residents and expectant mothers in a single reporting cycle.",
      "Dedicated donor-ringfenced funds allow international foundations and corporate partners to track patient-level outcomes with audited quarterly reporting.",
    ],
    sections: [
      {
        id: "executive-context",
        label: "Executive context & philanthropic thesis",
        paragraphs: [
          "Across rural India, delayed cancer diagnosis and untreated oral or nutritional conditions push thousands of households into catastrophic health expenditure each year. Most community screening drives stop at awareness — leaving families unable to navigate specialist diagnostics or surgery.",
          "Sambandh Edition 3 documents how Narayana Health Foundation closes the entire last mile: deploying mobile screening buses directly to district centres, digitising patient records on the spot, and integrating confirmed cases straight into Narayana Health’s tertiary oncology and surgical centres.",
        ],
      },
      {
        id: "program-hope",
        label: "Program H.O.P.E. — early oncology detection at scale",
        paragraphs: [
          "Built around high-prevalence, curable cancers — breast, cervical, and oral malignancies — Program H.O.P.E. combines low-dose digital mammography vans, colposcopy screening, and trained community health workers drawn from local villages.",
          "By embedding female health navigators inside each rural block, repeat screening turnout rose sharply while cultural hesitation around preventive checkups dropped measurably.",
        ],
        bullets: [
          "Same-day digital image capture linked asynchronously to senior radiologists at Mazumdar Shaw Cancer Centre.",
          "Automated follow-up tracking for biopsy confirmation, travel sponsorship, and zero-cost inpatient oncology care.",
          "Transparent per-beneficiary cost benchmarks enabling predictable multi-year philanthropic grants.",
        ],
      },
      {
        id: "mobile-dental-nutrition",
        label: "Mobile dental care & maternal nutrition support",
        paragraphs: [
          "Edition 3 also highlights integrated mobile dental vans serving peri-urban industrial belts and rural schools, alongside structured micronutrient and maternal-nutrition packs distributed to high-risk pregnant women.",
          "Pairing preventive dental hygiene with anaemia and blood-pressure monitoring allows one field visit to address multiple generational health risks efficiently.",
        ],
      },
      {
        id: "investor-governance",
        label: "Governance & co-investment pathways for international partners",
        paragraphs: [
          "International institutional donors, family foundations, and multinational CSR teams can co-fund dedicated mobile screening units, sponsor annual district screening cohorts, or underwrite surgical intervention pools with milestone-linked disbursements.",
          "All allocations operate under audited financial controls, Companies Act Schedule VII alignment, and quarterly clinical outcome dashboards verifying exact beneficiary counts and treatment completion.",
        ],
      },
    ],
    allocationHeading: "Program impact & co-investment snapshot",
    allocationIntro:
      "Key operational tracks featured in Sambandh Edition 3 available for institutional grants and corporate CSR partnerships:",
    allocationRows: [
      {
        program: "Program H.O.P.E. Mobile Oncology",
        geography: "Karnataka, West Bengal & Rajasthan",
        verifiedOutcome: "65,000+ women screened · early-stage referrals",
        partnershipFocus: "Mobile mammography van & biopsy sponsorship",
      },
      {
        program: "Rural Mobile Dental Outreach",
        geography: "Bengaluru Rural, Kolar & Mysuru",
        verifiedOutcome: "18,400+ preventive & restorative procedures",
        partnershipFocus: "Annual mobile unit operations & consumables",
      },
      {
        program: "Maternal Nutrition & Anaemia Drive",
        geography: "Tier-3 & rural primary health clusters",
        verifiedOutcome: "11,200+ expectant mothers supported",
        partnershipFocus: "6-month nutrition kits & haemoglobin tracking",
      },
      {
        program: "Tertiary Surgical Referral Corpus",
        geography: "National NH hospital network",
        verifiedOutcome: "100% cashless pathway for eligible BPL families",
        partnershipFocus: "Co-funded surgical & oncology treatment grants",
      },
    ],
    perspectiveQuote:
      "Sustainable healthcare philanthropy is not measured by the number of camps held, but by how many families receive a timely diagnosis, complete curative treatment, and return to productive livelihoods without falling into medical debt.",
    perspectiveAttribution: "Narayana Hrudayalaya Foundation — CSR & Global Partnerships Council",
    faqs: [
      {
        question: "How can international foundations or global corporates co-invest in Program H.O.P.E.?",
        answer:
          "Partners may fund dedicated screening cohorts, sponsor mobile diagnostic equipment, or contribute to ringfenced treatment funds through audited grant agreements with quarterly utilisation and clinical outcome reporting.",
      },
      {
        question: "What reporting and impact verification do funding partners receive?",
        answer:
          "Every institutional partner receives audited financial utilisation certificates, district-wise screening metrics, treatment completion statistics, and independent social return on investment (SROI) summaries.",
      },
      {
        question: "Can we download or share this briefing with our investment or CSR committee?",
        answer:
          "Yes — use the Download or Share buttons in the header bar at the top of this page to save a clean PDF copy or share a direct link with your committee.",
      },
    ],
  },
  {
    slug: "reinventing-new-normal",
    eyebrow: "Strategy Whitepaper · Health Systems",
    shortTitle: "RE-Inventing New Normal",
    title: "RE-Inventing the New Normal — Decentralized Community Care Architecture",
    summary:
      "A strategic whitepaper detailing Narayana Health’s hub-and-spoke rural triage blueprint, tele-ICU connectivity, and capital-efficient healthcare delivery models designed for resilient multi-year ESG impact investing.",
    category: "Strategy Whitepaper",
    published: "2026-10-18",
    displayDate: "October 2026",
    lastReviewed: "18 October 2026",
    readTime: "7 min read",
    creditName: "Narayana Health Strategy & Public Health Desk",
    creditSubtitle: "Health Systems Innovation & Global ESG",
    image: "/images/clinical-library/nh-palette/remote.webp",
    imageCaption:
      "Digital tele-consultation workflows connecting remote primary care clinics with senior hospital specialists.",
    facts: [
      { label: "Document Type", value: "Health Systems Whitepaper" },
      { label: "Delivery Model", value: "Hub-and-Spoke Digital Care" },
      { label: "Primary Focus", value: "Tele-Triage & Rural Access" },
      { label: "Target Audience", value: "ESG & Impact Investors" },
    ],
    keyHighlights: [
      "Demonstrates how low-cost tele-ECG, point-of-care diagnostics, and cloud EMR reduce avoidable tertiary hospital admissions by over 30%.",
      "Establishes a replicable rural clinic blueprint that connects primary nurses directly to quaternary specialists in under 15 minutes.",
      "Documents resilient supply-chain and workforce cross-training frameworks validated across 20+ Narayana Health hospitals.",
      "Outlines blended-finance opportunities where philanthropic capital de-risks rural diagnostics while hospital networks sustain clinical operations.",
    ],
    sections: [
      {
        id: "structural-gap",
        label: "The structural healthcare access gap",
        paragraphs: [
          "More than two-thirds of India’s population lives outside metropolitan hospital corridors, yet over three-quarters of specialist physicians remain concentrated in Tier-1 cities. Traditional brick-and-mortar hospital expansion alone cannot bridge this divide fast enough.",
          "RE-Inventing the New Normal outlines Narayana Health’s operational blueprint for pushing specialist clinical intelligence outward — pairing lightweight rural diagnostic spokes with centralized command hubs and proprietary Athma clinical software.",
        ],
      },
      {
        id: "hub-and-spoke",
        label: "Hub-and-spoke decentralized triage & tele-consults",
        paragraphs: [
          "At each community spoke, trained nurses capture structured vitals, 12-lead digital ECGs, and rapid lab markers that stream directly to specialist command desks in Bengaluru, Kolkata, or Delhi NCR.",
          "Patients requiring routine medication adjustments stay safely close to home, while acute cardiac, stroke, or surgical red flags trigger immediate pre-triaged hospital admission.",
        ],
        bullets: [
          "Cloud-linked ECG interpretation in under 10 minutes for rural chest-pain triage.",
          "Standardised tele-follow-up protocols cutting post-surgical travel costs for rural families by up to 60%.",
          "Offline-tolerant mobile capture designed for low-bandwidth district clinics.",
        ],
      },
      {
        id: "blended-impact-capital",
        label: "Unit economics & scalable global investment models",
        paragraphs: [
          "For international development agencies, impact funds, and corporate social investors, decentralized health systems deliver compelling social leverage: modest upfront capital for diagnostic spokes unlocks the full clinical capacity of an established quaternary hospital network.",
          "This whitepaper details transparent operating benchmarks per clinic spoke, enabling partners to co-design outcomes-linked grants across defined geographic clusters.",
        ],
      },
    ],
    allocationHeading: "Decentralized care levers & partnership matrix",
    allocationIntro:
      "Core system pillars documented in the whitepaper and open to global health-equity co-funding:",
    allocationRows: [
      {
        program: "Tele-ECG & Rural Cardiac Triage Nodes",
        geography: "District PHCs & partner rural clinics",
        verifiedOutcome: "10-min specialist ECG review · faster thrombolysis",
        partnershipFocus: "ECG hardware kits & hub specialist coverage",
      },
      {
        program: "Cloud Tele-ICU & Critical Care Support",
        geography: "Tier-2 & Tier-3 partner ICUs",
        verifiedOutcome: "24×7 intensivist oversight · lower ICU mortality",
        partnershipFocus: "Bedside telemetry & central monitoring desks",
      },
      {
        program: "Post-Discharge Digital Follow-Up",
        geography: "Pan-India cardiac & oncology cohorts",
        verifiedOutcome: "Higher medication adherence · lower travel burden",
        partnershipFocus: "Multilingual nurse-navigation teams",
      },
    ],
    perspectiveQuote:
      "Healthcare must move beyond buildings and beds. When specialist intelligence travels over digital networks instead of forcing fragile patients to travel hundreds of kilometres, both clinical outcomes and capital efficiency transform simultaneously.",
    perspectiveAttribution: "Office of Clinical Transformation — Narayana Health",
    faqs: [
      {
        question: "How does blended finance work with Narayana Health’s community care model?",
        answer:
          "Philanthropic or CSR capital funds rural diagnostic infrastructure, screening personnel, and subsidised care pathways, while Narayana Health contributes clinical specialists, EMR technology, and accredited tertiary hospital capacity.",
      },
      {
        question: "Can international NGOs or development partners pilot a specific state or district?",
        answer:
          "Yes — spokes can be deployed in modular district clusters (5–15 clinics per hub) with dedicated baseline and 12-month outcome measurement.",
      },
    ],
  },
  {
    slug: "covid-19-safety-recommendations",
    eyebrow: "Clinical Public Health Advisory",
    shortTitle: "Post-Lockdown Safety Guide",
    title: "Evidence-Based Clinical & Occupational Safety Recommendations",
    summary:
      "A comprehensive institutional clinical advisory authored by the Narayana Health CSR Advisory Council outlining practical infection control, workplace continuity, and community bio-safety standards.",
    category: "Clinical Advisory",
    published: "2026-09-20",
    displayDate: "September 2026",
    lastReviewed: "20 September 2026",
    readTime: "5 min read",
    creditName: "NH CSR Clinical Advisory Council",
    creditSubtitle: "Infection Control & Occupational Health",
    image: "/images/clinical-library/nh-palette/mask.webp",
    imageCaption:
      "Clinical infection-control protocols adapted for workplaces, industrial facilities, schools, and community spaces.",
    facts: [
      { label: "Advisory Scope", value: "Workplaces & Community Institutions" },
      { label: "Authored By", value: "NH Infection Control Specialists" },
      { label: "Protocol Standard", value: "WHO & ICMR Aligned" },
      { label: "Adoption", value: "300+ Partner Enterprises & Schools" },
    ],
    keyHighlights: [
      "Translates tertiary-hospital infection prevention standards into clear, operational checklists for factories, offices, transport hubs, and schools.",
      "Establishes tiered respiratory triage, ventilation benchmarks, and safe return-to-work medical clearance protocols.",
      "Includes high-risk workforce protection guidelines for employees with diabetes, hypertension, or cardiovascular comorbidities.",
      "Demonstrates Narayana Health’s institutional readiness to support corporate and municipal partners during public health emergencies.",
    ],
    sections: [
      {
        id: "clinical-rationale",
        label: "Translating hospital bio-safety to community institutions",
        paragraphs: [
          "During infectious disease surges and post-lockdown transitions, employers, schools, and local authorities face the dual challenge of protecting vulnerable individuals while restoring essential economic and educational activity.",
          "Drawing on experience managing high-volume hospital wards without compromising surgical safety, Narayana Health’s clinical council distilled core bio-safety protocols into an actionable six-month institutional playbook.",
        ],
      },
      {
        id: "workplace-pillars",
        label: "Five core pillars of institutional safety",
        paragraphs: [
          "The advisory prioritizes high-impact engineering and behavioural controls over performative measures, keeping compliance affordable for small enterprises and rural schools alike:",
        ],
        bullets: [
          "Airflow and ventilation verification across shared indoor rooms, cafeterias, and waiting halls.",
          "Non-punitive symptom self-reporting paired with rapid tele-triage to prevent workplace clusters.",
          "Staggered shift handovers and zoned sanitation schedules targeting high-touch clinical and common surfaces.",
          "Targeted preventive care for high-risk workers managing chronic cardiac, pulmonary, or metabolic illness.",
          "Clear isolation, referral, and safe medical return-to-work criteria aligned with public health guidelines.",
        ],
      },
      {
        id: "resilience-partnerships",
        label: "Emergency preparedness & institutional health partnerships",
        paragraphs: [
          "For international corporate partners operating manufacturing or technology campuses in India, Narayana Health offers ongoing occupational health advisory, on-site medical rooms, and emergency triage integration.",
        ],
      },
    ],
    allocationHeading: "Institutional preparedness & deployment tracks",
    allocationIntro:
      "Operational readiness domains covered by the NH Clinical Advisory Council:",
    allocationRows: [
      {
        program: "Workplace Bio-Safety Audits",
        geography: "Industrial corridors & corporate campuses",
        verifiedOutcome: "300+ partner sites trained on ventilation & triage",
        partnershipFocus: "Occupational health & emergency readiness grants",
      },
      {
        program: "School & Campus Hygiene Protocols",
        geography: "Government & aided schools",
        verifiedOutcome: "85,000+ students & teachers covered",
        partnershipFocus: "WASH infrastructure & teacher health training",
      },
      {
        program: "High-Risk Workforce Screening",
        geography: "Manufacturing & logistics hubs",
        verifiedOutcome: "Early hypertension, diabetes & cardiac detection",
        partnershipFocus: "Employer-sponsored preventive screening camps",
      },
    ],
    perspectiveQuote:
      "Public health resilience is built before a crisis arrives. Clear clinical protocols, trained community responders, and accessible tele-triage keep both families and institutions safe.",
    perspectiveAttribution: "Infection Control & Community Health Board — Narayana Health",
    faqs: [
      {
        question: "Can corporate or international organisations adapt these protocols for their campuses?",
        answer:
          "Yes — Narayana Health’s occupational health and CSR advisory teams assist partner organisations in tailoring infection control, first-aid, and chronic-disease screening programmes.",
      },
      {
        question: "Are these recommendations aligned with international public health guidelines?",
        answer:
          "All clinical recommendations are reviewed against WHO, CDC, and Indian Council of Medical Research (ICMR) standards by Narayana Health’s Hospital Infection Control Committee.",
      },
    ],
  },
  {
    slug: "sambandh-edition-2",
    eyebrow: "Quarterly Impact Briefing · Edition 2",
    shortTitle: "Sambandh Edition 2",
    title: "Sambandh — Maternal Health & School Wellness Report (Edition 2)",
    summary:
      "Field outcomes from our Maternal & Obstetric Monitoring (MOM) initiative across rural taluks, adolescent school hygiene and vision drives, and scalable donor co-funding models for maternal-child health.",
    category: "Quarterly Impact Report",
    published: "2026-06-22",
    displayDate: "June 2026",
    lastReviewed: "22 June 2026",
    readTime: "6 min read",
    creditName: "Narayana Hrudayalaya Foundation",
    creditSubtitle: "Maternal, Child & School Health Programme",
    image: "/images/clinical-library/nh-palette/school.webp",
    imageCaption:
      "Preventive health screening, vision checks, and hygiene workshops conducted across rural partner schools.",
    facts: [
      { label: "Publication Cycle", value: "Q1 FY 2026–27" },
      { label: "Core Focus", value: "Maternal & School Health" },
      { label: "Programme Name", value: "MOM & School Wellness" },
      { label: "Impact Metric", value: "High-Risk Pregnancies Flagged Early" },
    ],
    keyHighlights: [
      "Maternal & Obstetric Monitoring (MOM) equips rural field workers with point-of-care blood pressure, haemoglobin, and gestational diabetes screening tools.",
      "High-risk pregnancies are flagged weeks before delivery and connected directly to specialist obstetric and NICU backup.",
      "School health camps delivered vision screening, corrective spectacles, dental checkups, and menstrual hygiene education across rural blocks.",
      "Clear per-mother and per-school unit costs enable global philanthropic donors to sponsor entire rural taluks transparently.",
    ],
    sections: [
      {
        id: "mom-initiative",
        label: "Maternal & Obstetric Monitoring (MOM) in rural taluks",
        paragraphs: [
          "Preventable maternal and neonatal complications — including severe anaemia, pre-eclampsia, and unmanaged gestational diabetes — remain leading drivers of avoidable risk in underserved districts.",
          "Through Program MOM, community health nurses conduct structured trimester-wise checkups directly inside village centres, logging vitals digitally so obstetricians can review trends and intervene early.",
        ],
      },
      {
        id: "school-wellness",
        label: "School vision, dental & adolescent hygiene drives",
        paragraphs: [
          "Uncorrected refractive error and nutritional deficiencies quietly hold back classroom learning for thousands of rural children. Narayana Health’s school wellness teams pair comprehensive eye and ear screening with free prescription eyeglasses and adolescent health education.",
        ],
        bullets: [
          "Annual vision, hearing, dental, and cardiac murmur screening for primary and secondary students.",
          "Free corrective spectacles dispensed within 14 days of diagnosis.",
          "Dedicated menstrual hygiene awareness and dignified sanitation partnerships for adolescent girls.",
        ],
      },
      {
        id: "donor-scalability",
        label: "Scalable co-investment for global maternal-child health grants",
        paragraphs: [
          "Maternal and school health programmes offer one of the highest verified social returns in global health philanthropy. International foundations can underwrite an entire block of 25–50 rural schools or 2,000+ monitored pregnancies with audited cohort tracking from enrolment through healthy delivery.",
        ],
      },
    ],
    allocationHeading: "Maternal & child health impact snapshot",
    allocationIntro:
      "Programme cohorts documented in Sambandh Edition 2 open for philanthropic partnership:",
    allocationRows: [
      {
        program: "Program MOM (Maternal Monitoring)",
        geography: "Rural taluks across Karnataka & Eastern India",
        verifiedOutcome: "14,500+ antenatal screenings · early high-risk triage",
        partnershipFocus: "Point-of-care diagnostic kits & obstetric referrals",
      },
      {
        program: "School Vision & Cardiac Murmur Screening",
        geography: "210+ government & rural aided schools",
        verifiedOutcome: "62,000+ children screened · early congenital flags",
        partnershipFocus: "Mobile screening teams & corrective eyewear",
      },
      {
        program: "Adolescent Nutrition & Hygiene",
        geography: "Rural secondary schools",
        verifiedOutcome: "24,000+ adolescent girls reached",
        partnershipFocus: "Health education & anaemia-reduction packs",
      },
    ],
    perspectiveQuote:
      "Investing in a safe pregnancy and a healthy childhood compounds across an entire generation — protecting families from avoidable heartbreak and empowering children to stay in school.",
    perspectiveAttribution: "Maternal & Child Health CSR Lead — Narayana Hrudayalaya Foundation",
    faqs: [
      {
        question: "What happens if a school screening detects a child with a congenital heart murmur?",
        answer:
          "Every child flagged with a suspected cardiac murmur receives a free echocardiogram at a Narayana Health hospital, and confirmed surgical cases are enrolled in our charitable paediatric cardiac surgery corpus at zero cost to the family.",
      },
      {
        question: "How can an international donor sponsor a rural school cluster?",
        answer:
          "Partners can sponsor modular clusters starting from 20 schools, receiving baseline screening data, follow-up treatment completion metrics, and audited utilisation reports.",
      },
    ],
  },
  {
    slug: "sambandh-edition-1",
    eyebrow: "Inaugural Impact Briefing · Edition 1",
    shortTitle: "Sambandh Edition 1",
    title: "Sambandh — Grassroots Partnerships & Community Radio Report (Edition 1)",
    summary:
      "The inaugural edition of Sambandh chronicling Narayana Health Foundation’s community partnerships, Namma Naadi 90.4 FM health broadcasting reach, and institutional governance model.",
    category: "Quarterly Impact Report",
    published: "2026-03-25",
    displayDate: "March 2026",
    lastReviewed: "25 March 2026",
    readTime: "5 min read",
    creditName: "Narayana Hrudayalaya Foundation",
    creditSubtitle: "Community Health & Public Broadcasting",
    image: "/images/clinical-library/nh-palette/radio.webp",
    imageCaption:
      "Community radio programming on Namma Naadi 90.4 FM connecting clinicians directly with rural households.",
    facts: [
      { label: "Publication Cycle", value: "Inaugural Edition · FY 2025–26" },
      { label: "Broadcast Reach", value: "400K+ Listeners (90.4 FM)" },
      { label: "Daily On-Air", value: "14 Hours · Local Dialects" },
      { label: "Community Model", value: "Doctor Call-In & Rural Camps" },
    ],
    keyHighlights: [
      "Namma Naadi 90.4 FM broadcasts 14 hours daily in Kannada and local dialects, connecting rural callers directly with Narayana Health doctors free of charge.",
      "Over 8,500 health literacy episodes aired covering cardiac warning signs, maternal safety, mental wellbeing, and preventive nutrition.",
      "Community health camps paired directly with local radio announcements increased preventive screening turnout across surrounding villages.",
      "Sets out the founding charter of Narayana Hrudayalaya Foundation for transparent local and global philanthropic collaboration.",
    ],
    sections: [
      {
        id: "founding-vision",
        label: "Why community trust comes before clinical intervention",
        paragraphs: [
          "Even when free clinical care is available, misinformation, fear of hospitals, and lack of awareness often keep rural families away until illness becomes life-threatening.",
          "Sambandh Edition 1 documents how Narayana Health built sustained two-way community trust through neighbourhood radio, local village health volunteers, and transparent referral networks.",
        ],
      },
      {
        id: "namma-naadi",
        label: "Namma Naadi 90.4 FM — credible medical guidance on air",
        paragraphs: [
          "Broadcasting from Bengaluru Rural, Namma Naadi ('Our Pulse') invites senior cardiologists, paediatricians, gynaecologists, and public health educators onto live interactive shows where listeners dial in anonymously with real family health questions.",
        ],
        bullets: [
          "32,000+ live listener health queries answered directly by qualified clinicians.",
          "Rapid public health alerts during seasonal dengue, heatwaves, and immunisation drives.",
          "Companion mobile streaming app extending reach to rural youth and migrant families.",
        ],
      },
      {
        id: "foundation-partnerships",
        label: "Partnering with local panchayats, NGOs & global donors",
        paragraphs: [
          "Edition 1 outlines how Narayana Hrudayalaya Foundation aligns grassroots NGOs, district health authorities, and international funding partners around shared clinical indicators — ensuring zero duplication and measurable community health gains.",
        ],
      },
    ],
    allocationHeading: "Community engagement & broadcasting tracks",
    allocationIntro:
      "Foundational community health programmes introduced in Sambandh Edition 1:",
    allocationRows: [
      {
        program: "Namma Naadi 90.4 FM Health Broadcasts",
        geography: "Bengaluru Rural & adjoining panchayats",
        verifiedOutcome: "400K+ listeners · 8,500+ health episodes",
        partnershipFocus: "Sponsored thematic health series & studio ops",
      },
      {
        program: "Village Health Camp Mobilisation",
        geography: "350+ annual rural health camps",
        verifiedOutcome: "120K+ free consultations & ECG screenings",
        partnershipFocus: "Camp diagnostics, medicines & referral transport",
      },
      {
        program: "Community Health Worker Training",
        geography: "Partner rural taluks",
        verifiedOutcome: "Trained local women health navigators",
        partnershipFocus: "Capacity-building fellowships & toolkits",
      },
    ],
    perspectiveQuote:
      "When a trusted local voice explains early warning signs in a family’s own language, preventive medicine stops feeling intimidating and becomes part of everyday life.",
    perspectiveAttribution: "Community Outreach & Broadcasting Team — Narayana Health",
    faqs: [
      {
        question: "Can global health partners sponsor dedicated awareness series on Namma Naadi 90.4 FM?",
        answer:
          "Yes — partners focused on maternal health, non-communicable diseases, eye care, or immunisation can co-produce clinician-vetted local-language broadcast series paired with on-ground screening camps.",
      },
      {
        question: "How is listener impact measured?",
        answer:
          "Broadcast reach is tracked alongside live call-in logs, mobile app streaming analytics, and direct camp attendance referrals linked to on-air announcements.",
      },
    ],
  },
  {
    slug: "annual-csr-governance-report",
    eyebrow: "Statutory & ESG Impact Disclosure · FY 2025–26",
    shortTitle: "Annual CSR Governance Charter",
    title: "Annual CSR Social Impact & Governance Charter (FY 2025–26)",
    summary:
      "Audited annual disclosure of Narayana Hrudayalaya Foundation’s social return on investment (SROI), Schedule VII compliance, charitable paediatric cardiac surgery outcomes, and governance framework for international investors and institutional donors.",
    category: "Statutory & ESG Report",
    published: "2026-07-31",
    displayDate: "Annual FY 2025–26",
    lastReviewed: "31 July 2026",
    readTime: "8 min read",
    creditName: "Board CSR Committee & Narayana Hrudayalaya Foundation",
    creditSubtitle: "Audited Governance, ESG & Institutional Philanthropy",
    image: "/images/clinical-library/nh-palette/report.webp",
    imageCaption:
      "Audited annual governance, clinical impact measurement, and statutory compliance across Narayana Health Foundation.",
    facts: [
      { label: "Reporting Period", value: "FY 2025–26 (Audited)" },
      { label: "Statutory Alignment", value: "Sec. 135 & Schedule VII" },
      { label: "Lives Touched", value: "1.2M+ Cumulative Beneficiaries" },
      { label: "Little Hearts Saved", value: "15,000+ Surgeries · 98.7% Survival" },
    ],
    keyHighlights: [
      "100% independently audited fund utilisation certified under Section 135 and Schedule VII of the Companies Act, 2013.",
      "Over 15,000 free and subsidised paediatric congenital heart surgeries delivered with globally benchmarked 98.7% survival outcomes.",
      "Direct hospital integration ensures over 92% of philanthropic funds flow directly into patient care, diagnostics, and clinical outreach rather than administrative overhead.",
      "Structured multi-year co-investment framework ready for international foundations, diaspora philanthropic trusts, ESG investors, and corporate CSR committees.",
    ],
    sections: [
      {
        id: "investor-summary",
        label: "Executive summary for international partners & investors",
        paragraphs: [
          "Narayana Hrudayalaya Foundation was built on Founder Dr. Devi Prasad Shetty’s conviction that no child or economically vulnerable family should be denied life-saving tertiary care for lack of financial resources.",
          "Unlike standalone grant-making intermediaries, our foundation operates inside India’s largest cardiac and multi-speciality hospital ecosystem — delivering world-class clinical outcomes at a fraction of Western procedure costs and multiplying the real-world impact of every philanthropic dollar or rupee deployed.",
        ],
      },
      {
        id: "sroi-outcomes",
        label: "Audited clinical outcomes & social return on investment (SROI)",
        paragraphs: [
          "Every flagship programme — from paediatric congenital heart surgery and rural cancer screening to railway emergency centres and nursing scholarships — is evaluated on hard clinical and socioeconomic metrics rather than spend alone.",
        ],
        bullets: [
          "15,000+ congenital paediatric cardiac surgeries funded with full ICU, implant, and post-operative coverage.",
          "180,000+ commuters stabilised across 24×7 charitable railway station emergency centres.",
          "65,000+ rural women screened through mobile digital mammography vans under Program H.O.P.E.",
          "Over 1.2 million cumulative rural and urban-poor beneficiaries reached across primary camps and tertiary referrals.",
        ],
      },
      {
        id: "governance-controls",
        label: "Board oversight, compliance & financial transparency",
        paragraphs: [
          "A Board-level CSR Committee oversees annual budgets, partner due diligence, quarterly utilisation audits, and independent third-party impact assessments in accordance with SEBI (LODR) and Companies Act mandates.",
          "International philanthropic partners receive dedicated project accounting, clear beneficiary eligibility verification, and audited utilisation certificates aligned with global grant governance expectations.",
        ],
      },
      {
        id: "co-investment-models",
        label: "How global partners can invest with Narayana Health Foundation",
        paragraphs: [
          "We welcome long-term partnerships with international philanthropic foundations, multilateral health agencies, impact investors, and corporate CSR desks across four high-impact tracks: Paediatric Cardiac Surgery Endowment, Program H.O.P.E. Rural Oncology Fleet, Maternal & Child Rural Hubs, and Allied Health / Nursing Scholarships for underserved youth.",
        ],
      },
    ],
    allocationHeading: "FY 2025–26 impact & capital deployment overview",
    allocationIntro:
      "Primary philanthropic tracks audited under Narayana Hrudayalaya Foundation’s annual governance charter:",
    allocationRows: [
      {
        program: "Saving Little Hearts (Paediatric Cardiac)",
        geography: "Pan-India & developing-nation referrals",
        verifiedOutcome: "15,000+ surgeries · 98.7% clinical survival",
        partnershipFocus: "Per-child surgical sponsorship & endowment grants",
      },
      {
        program: "Program H.O.P.E. & Rural Health Camps",
        geography: "350+ annual rural camps · 14+ districts",
        verifiedOutcome: "1.2M+ beneficiaries · 65K+ mammograms",
        partnershipFocus: "Mobile screening fleet & diagnostic consumables",
      },
      {
        program: "Railway Emergency & Trauma Desks",
        geography: "Major commuter rail hubs",
        verifiedOutcome: "180,000+ rapid triage & CPR interventions",
        partnershipFocus: "24×7 paramedic & resuscitation station funding",
      },
      {
        program: "UDAAN & Nursing Scholarships",
        geography: "Economically disadvantaged youth",
        verifiedOutcome: "Accredited healthcare careers & placement",
        partnershipFocus: "Multi-year clinical education fellowships",
      },
    ],
    perspectiveQuote:
      "When transparent corporate governance meets high-volume clinical excellence, philanthropic capital achieves extraordinary human scale — turning every contribution into verified lives saved and families lifted out of medical poverty.",
    perspectiveAttribution: "Board CSR Committee — Narayana Hrudayalaya Limited",
    faqs: [
      {
        question: "How can international organisations initiate a CSR or philanthropic partnership?",
        answer:
          "Reach out to our CSR & Global Partnerships Desk via the Contact Us page to schedule a diligence briefing, review audited Schedule VII filings, and co-design a dedicated impact track.",
      },
      {
        question: "What proportion of donor funding goes directly to patient care and field delivery?",
        answer:
          "Because administrative infrastructure and clinical teams are anchored within Narayana Health’s hospital network, over 92% of dedicated programme grants are deployed directly into patient surgeries, screening diagnostics, and community health delivery.",
      },
      {
        question: "Are independent impact assessments and annual filings available for committee review?",
        answer:
          "Yes — audited annual CSR disclosures, Form CSR-2 summaries, and independent SROI evaluations are shared directly with institutional partners and published in our Stakeholder Relations archive.",
      },
    ],
  },
];

export function getCsrEditorialBySlug(slug: string): CsrEditorialDocument | null {
  return CSR_EDITORIAL_DOCUMENTS.find((doc) => doc.slug === slug) ?? null;
}

export function getOtherCsrEditorials(currentSlug: string) {
  return CSR_EDITORIAL_DOCUMENTS.filter((doc) => doc.slug !== currentSlug).map((doc) => ({
    href: `/csr/editorials/${doc.slug}`,
    title: doc.title,
    category: doc.category,
    author: "Narayana Health Foundation",
    image: doc.image,
    publishedDate: doc.displayDate,
    description: doc.summary,
    action: "Read more",
  }));
}

export function getCsrEditorialReadTime(id: string): string {
  return CSR_EDITORIAL_DOCUMENTS.find((d) => d.slug === id)?.readTime
    ?? CSR_EDITORIALS_DATA.find((d) => d.id === id)?.fileSize
    ?? "6 min read";
}
