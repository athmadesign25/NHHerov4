export interface TimelineYearMilestone {
  year: string;
  headline: string;
  image: string;
  imagePosition?: string;
  location: string;
  description: string;
  metric?: string;
}

export interface AboutTimelineEra {
  id: string;
  eraLabel: string;
  rangeShort: string;
  startYear: number;
  endYear: number;
  title: string;
  narrativeLead: string;
  image: string;
  imageAlt: string;
  kpiValue: string;
  kpiLabel: string;
  milestones: TimelineYearMilestone[];
}

export interface AboutOverviewStory {
  id: string;
  slug: string;
  category: string;
  publishedDate: string;
  readTime: string;
  title: string;
  excerpt: string;
  author: string;
  image: string;
  imageAlt: string;
  highlights: string[];
  bodyParagraphs: string[];
  heroMetrics: { value: string; label: string }[];
  keyFacts: { label: string; value: string }[];
  pillars: { title: string; subtitle: string; description: string }[];
  impactCallout: { title: string; body: string };
  ctaLabel: string;
  ctaHref: string;
}

export interface AboutHonourItem {
  id: string;
  category: "Global Accreditations" | "Clinical Records" | "Network Excellence";
  year: string;
  title: string;
  issuingBody: string;
  unitLocation: string;
  summary: string;
  citation: string;
  badgeImage?: string;
  badgeAlt?: string;
  metricCallout: string;
}

export const ABOUT_HERO_STATS = [
  { value: "26 Yrs", label: "Clinical Heritage" },
  { value: "45+", label: "Hospitals & Centres" },
  { value: "150K+", label: "Cardiac Surgeries" },
  { value: "100%", label: "JCI & CAP Accredited" },
];

export const ABOUT_TIMELINE_ERAS: AboutTimelineEra[] = [
  {
    id: "era-foundation",
    eraLabel: "Era 01 · Seeds of Compassion",
    rangeShort: "2000 – 2005",
    startYear: 2000,
    endYear: 2005,
    title: "Where Affordable Cardiac Scale Began",
    narrativeLead:
      "Dr. Devi Prasad Shetty established Narayana Hrudayalaya on a radical premise: high-complexity heart surgery should never be rationed by wealth.",
    image: "/images/csr/csr-pediatric-cardiac.jpg",
    imageAlt: "Paediatric cardiac clinicians caring for a young heart patient at Narayana Health",
    kpiValue: "280 Beds",
    kpiLabel: "Foundational Cardiac Flagship in Bengaluru",
    milestones: [
      {
        year: "2000",
        image: "/speciality-media/gjdktEVS3ZedbGj9vxIt.webp",
        headline: "Narayana Hrudayalaya Opens in Bommasandra",
        location: "Bengaluru, Karnataka",
        description:
          "Launched our flagship cardiac institute in Bengaluru alongside Rabindranath Tagore International Institute of Cardiac Sciences (RTIICS) in Kolkata.",
        metric: "Day 1 Mission",
      },
      {
        year: "2003",
        image: "/images/csr/csr-health-camps.jpg",
        imagePosition: "49% 34%",
        headline: "Micro-Health Insurance & High-Volume Model",
        location: "Karnataka & West Bengal",
        description:
          "Co-pioneered Yeshasvini co-operative health coverage for rural farmers while globally demonstrating western-grade outcomes at accessible costs.",
        metric: "Harvard Case Study",
      },
    ],
  },
  {
    id: "era-quaternary",
    eraLabel: "Era 02 · Superspeciality Hubs",
    rangeShort: "2008 – 2011",
    startYear: 2008,
    endYear: 2011,
    title: "Multi-Organ Institutes & National Hubs",
    narrativeLead:
      "What began in cardiac sciences expanded rapidly into integrated quaternary health cities covering oncology, neurosciences, renal care, and transplants.",
    image: "/images/specialities/Oncology Institute.jpg",
    imageAlt: "Senior oncology team reviewing multi-disciplinary cancer treatment protocols",
    kpiValue: "5 Cities",
    kpiLabel: "Integrated Regional Tertiary Campuses",
    milestones: [
      {
        year: "2008",
        image: "/assets/hospital_exterior_1.jpg",
        headline: "Jaipur & Jamshedpur Centres Commissioned",
        location: "Rajasthan & Jharkhand",
        description:
          "Brought tertiary cardiac interventions and critical trauma infrastructure into high-demand regional healthcare corridors.",
      },
      {
        year: "2009",
        image: "/speciality-media/KztpC4GYDq70ncLAFLSv.webp",
        headline: "Mazumdar Shaw Medical & Cancer Centre",
        location: "Narayana Health City, Bengaluru",
        description:
          "Inaugurated one of Asia's largest integrated cancer, bone marrow transplant, and multi-organ quaternary medical complexes.",
        metric: "Asia Flagship",
      },
      {
        year: "2010",
        image: "/images/cardiac/interventional_cathlab.jpg",
        imagePosition: "66% 42%",
        headline: "Ahmedabad & Raipur Institutes Launch",
        location: "Gujarat & Chhattisgarh",
        description:
          "Established round-the-clock tertiary heart care, organ retrieval networks, and multi-specialty ICUs across Western and Central India.",
      },
    ],
  },
  {
    id: "era-global",
    eraLabel: "Era 03 · Global & Public Trust",
    rangeShort: "2012 – 2016",
    startYear: 2012,
    endYear: 2016,
    title: "Crossing Oceans & Listing Publicly",
    narrativeLead:
      "Narayana Health exported India's process-driven clinical delivery to the Western Hemisphere while earning public investor confidence on NSE & BSE.",
    image: "/images/specialities/Advance Heart Care.jpg",
    imageAlt: "Modern Narayana Health surgical theatre delivering global heart care standards",
    kpiValue: "Cayman + IPO",
    kpiLabel: "International Hospital & BSE/NSE Listing",
    milestones: [
      {
        year: "2012",
        image: "/speciality-media/aRn89LPQ7p1zMCysRFNO.webp",
        headline: "Mysuru, Durgapur & Bengaluru HSR Expansion",
        location: "Pan-India Network",
        description:
          "Scaled standardized clinical pathways across tier-1 and tier-2 cities to reduce inter-city patient travel for tertiary procedures.",
      },
      {
        year: "2014",
        // East End campus photograph from healthcitycaymanislands.com/our-locations/health-city-cayman-islands/.
        image: "/images/about/health-city-east-end.webp",
        headline: "Health City Cayman Islands Opens",
        location: "Grand Cayman, Caribbean",
        description:
          "Commissioned our JCI-accredited international tertiary hospital serving North America and the Caribbean with Indian clinical excellence.",
        metric: "Global Blueprint",
      },
      {
        year: "2016",
        image: "/images/cardiac/paediatric_cardiology.jpg",
        headline: "BSE / NSE Public Listing & SRCC Mumbai",
        location: "Mumbai & Exchanges",
        description:
          "Listed Narayana Hrudayalaya Limited publicly and partnered to launch NH SRCC Children's Hospital in Mumbai for pediatric superspeciality care.",
        metric: "NSE / BSE",
      },
    ],
  },
  {
    id: "era-digital-expansion",
    eraLabel: "Era 04 · Robotics & Tele-ICU Scale",
    rangeShort: "2017 – 2020",
    startYear: 2017,
    endYear: 2020,
    title: "North India Flagships & Virtual Critical Care",
    narrativeLead:
      "Strengthened oncology and cardiac care across Delhi NCR and Jammu while wiring command-centre Tele-ICUs for nationwide pandemic resilience.",
    image: "/images/cardiac/robotic_cardiac_surgery.jpg",
    imageAlt: "Robotic-assisted precision surgical console at Narayana Health",
    kpiValue: "24×7 Tele-ICU",
    kpiLabel: "Digital Command & Robotic Surgical Suites",
    milestones: [
      {
        year: "2017",
        image: "/images/cardiac/cardiac_surgery_or.jpg",
        headline: "Jammu Superspeciality Institute",
        location: "Katra, Jammu & Kashmir",
        description:
          "Commissioned Shri Mata Vaishno Devi Narayana Superspeciality Hospital bringing oncology and cardiac interventions closer to northern communities.",
      },
      {
        year: "2018",
        image: "/images/specialities/Oncology Institute.jpg",
        headline: "Dharamshila Narayana Delhi Integration",
        location: "New Delhi",
        description:
          "Strengthened North India comprehensive cancer care, stem cell transplantation, and stereotactic radiosurgery in the national capital.",
      },
      {
        year: "2019",
        image: "/assets/hospital_exterior_3.jpg",
        headline: "Gurugram DLF Flagship & Leadership",
        location: "Gurugram, Delhi NCR",
        description:
          "Started operations in Gurugram with a modern medical facility in DLF, alongside Dr. Emmanuel Rupert taking charge as MD & Group CEO.",
        metric: "Delhi NCR Hub",
      },
      {
        year: "2020",
        image: "/images/cardiac/heart_transplant_icu.jpg",
        imagePosition: "73% 45%",
        headline: "Remote Tele-ICU & Emergency Command",
        location: "Pan-India Network",
        description:
          "Connected remote district ICUs and international clinics directly to central intensivist hubs for continuous critical monitoring.",
      },
    ],
  },
  {
    id: "era-accreditations",
    eraLabel: "Era 05 · World Records & Enterprise Quality",
    rangeShort: "2022 – 2023",
    startYear: 2022,
    endYear: 2023,
    title: "Global Accreditations & Guinness Record",
    narrativeLead:
      "Earned India's first group-wide JCI Enterprise Accreditation alongside a Guinness World Record in preventive heart screening.",
    image: "/images/cardiac/cardiology_clinical.jpg",
    imageAlt: "Narayana Health diagnostic specialists celebrating global quality benchmarks",
    kpiValue: "3,797 ECGs",
    kpiLabel: "Guinness World Record in a Single Day",
    milestones: [
      {
        year: "2022",
        image: "/images/specialities/Bone & Joint.jpg",
        headline: "Acquired Sparsha Hospital, Bommasandra",
        location: "Bengaluru, Karnataka",
        description:
          "Integrated Sparsha Hospital into Narayana Health City to create a dedicated, world-class quaternary orthopaedics and joint replacement centre.",
        metric: "Ortho Expansion",
      },
      {
        year: "2023",
        image: "/images/cardiac/cardiology_clinical.jpg",
        headline: "Guinness World Record · CAP · JCI Enterprise",
        location: "Enterprise-Wide Milestone",
        description:
          "Set a Guinness World Record conducting 3,797 ECGs in a single day, earned South India's first hospital lab CAP accreditation, and became India's first hospital group awarded JCI Enterprise Accreditation.",
        metric: "1st in India",
      },
    ],
  },
  {
    id: "era-future",
    eraLabel: "Era 06 · AI Precision & Integrated Care",
    rangeShort: "2024 – 2026",
    startYear: 2024,
    endYear: 2026,
    title: "HIMSS Stage 6 & Next-Gen Healthcare OS",
    narrativeLead:
      "Transforming care from episodic hospital stays into an AI-native preventive ecosystem uniting primary clinics, financing, and predictive medicine.",
    image: "/images/heroes/treatments_hero_clean.jpg",
    imageAlt: "Clinicians collaborating over predictive digital clinical intelligence systems",
    kpiValue: "HIMSS Stage 6",
    kpiLabel: "India's 1st Subcontinent Validation",
    milestones: [
      {
        year: "2024",
        image: "/health-checkup-consultation.jpg",
        headline: "Narayana Health Insurance 'Aditi' & One Health",
        location: "Pan-India Integrated Care",
        description:
          "Launched Narayana Health Insurance Limited (NHIL) and neighborhood Narayana One Health clinics to unify outpatient diagnostics, primary physicians, and surgery.",
        metric: "One Health",
      },
      {
        year: "2025",
        image: "/images/heroes/diagnostics_hero_clean.jpg",
        imagePosition: "92% 43%",
        headline: "Quarter-Century Silver Jubilee & Athma AI",
        location: "25+ Years · ₹5,480+ Cr Scale",
        description:
          "Celebrated 25 years of healing while deploying Athma & MedhaX AI clinical copilots for paperless ward rounding and faster discharge coordination.",
        metric: "25 Years",
      },
      {
        year: "2026",
        image: "/bento-advanced-technology.jpg",
        imagePosition: "74% 42%",
        headline: "HIMSS AMAM Stage 6 & Greenfield Campuses",
        location: "Bengaluru · Kolkata · Raipur",
        description:
          "Achieved HIMSS Analytics Maturity Assessment Model (AMAM) Stage 6 validation — first in the Indian subcontinent — while expanding new greenfield beds across key hubs.",
        metric: "Stage 6 AI",
      },
    ],
  },
];

export const ABOUT_TIMELINE_MILESTONES = ABOUT_TIMELINE_ERAS.flatMap(era => era.milestones);

export const ABOUT_OVERVIEW_STORIES: AboutOverviewStory[] = [
  {
    id: "artificial-heart-implant",
    slug: "asias-first-artificial-heart-implant",
    category: "CLINICAL BREAKTHROUGH",
    publishedDate: "Flagship Milestone",
    readTime: "3 min read",
    title: "Asia's First Heart Hospital with an Artificial Heart Implant",
    excerpt:
      "How Narayana Health's cardiac surgical board pioneered mechanical circulatory support and total artificial heart bridging for end-stage heart failure.",
    author: "NH Cardiac Sciences Board",
    image: "/images/clinical-library/nh-palette/heart.webp",
    imageAlt: "A clinician holding a model of the human heart",
    highlights: [
      "Pioneering LVAD & Artificial Heart implantation in Asia",
      "Integrated Heart Failure, Transplant & Mechanical Support team",
      "Standardized post-operative ICU recovery protocols",
    ],
    bodyParagraphs: [
      "In a groundbreaking achievement that marked a new era in Indian and Asian cardiac care, Narayana Health became the first heart hospital in Asia to successfully perform an artificial heart implant for a critically ill patient.",
      "Backed by round-the-clock perfusionists, cardiac intensivists, and transplant coordinators at Narayana Health City, the surgical team bridged a profound clinical gap for patients facing end-stage biventricular failure.",
      "Today, Narayana Health operates one of the world's highest-volume adult and paediatric cardiac surgery programs, routinely executing robotic valve repairs, complex aortic arch reconstructions, and heart-lung transplants with benchmark survival outcomes.",
    ],
    heroMetrics: [
      { value: "1st in Asia", label: "Artificial Heart Implant" },
      { value: "150K+", label: "Cardiac Surgeries" },
      { value: "24×7", label: "Mechanical Support ICU" },
      { value: "JCI", label: "Enterprise Accredited" },
    ],
    keyFacts: [
      { label: "Focus Area", value: "Cardiac Sciences & Transplant" },
      { label: "Clinical Board", value: "NH Cardiac Sciences Board" },
      { label: "Reading Time", value: "3 min read" },
    ],
    pillars: [
      {
        title: "Mechanical Circulatory Bridging",
        subtitle: "LVAD & Total Artificial Heart",
        description: "Multidisciplinary evaluation and implantation protocols for patients with severe biventricular failure awaiting recovery or transplant.",
      },
      {
        title: "Dedicated Cardiac Perfusion & ICU",
        subtitle: "24×7 Intensivist Coverage",
        description: "Continuous hemodynamic monitoring, ECMO readiness, and specialized nursing ratios engineered for complex post-operative cardiac recovery.",
      },
      {
        title: "High-Volume Surgical Precision",
        subtitle: "Adult & Paediatric Excellence",
        description: "Standardized checklists across robotic valve repair, aortic arch surgery, and congenital repairs keep clinical complication rates low.",
      },
    ],
    impactCallout: {
      title: "Setting Continental Benchmarks in End-Stage Heart Care",
      body: "By uniting surgical innovation with structured ICU pathways and transplant coordination, Narayana Health transformed access to advanced mechanical circulatory support across South Asia.",
    },
    ctaLabel: "Explore Cardiac Sciences",
    ctaHref: "/specialities/cardiac-sciences",
  },
  {
    id: "strengths-pillars",
    slug: "our-strengths-technology-brand-people",
    category: "OPERATING PHILOSOPHY",
    publishedDate: "Core Charter",
    readTime: "4 min read",
    title: "Our Strengths: Technology, Brand, People, Discipline, Compassion",
    excerpt:
      "Inside the five institutional pillars empowering thousands of clinicians to deliver complex quaternary care safely at unprecedented scale.",
    author: "NH Clinical Governance",
    image: "/images/clinical-library/nh-palette/community.webp",
    imageAlt: "A nurse speaking with a patient at a community clinic",
    highlights: [
      "Proprietary digital EMR (Athma) built in-house for clinical safety",
      "Protocolized clinical pathways reducing avoidable length-of-stay",
      "Unwavering commitment that affordability never compromises ethics",
    ],
    bodyParagraphs: [
      "Our sustained impact comes from uniting cutting-edge medical technology, institutional clinical trust, dedicated multi-disciplinary specialists, rigorous operational discipline, and deep human compassion.",
      "Rather than treating high-volume throughput and personalized bedside care as opposites, Narayana Health systematizes surgical checklists, pharmacy inventory, and ICU handoffs—freeing doctors to spend maximum focus on the patient and family.",
      "This discipline ensures consistent clinical quality across every campus, whether at our 1,000+ bed quaternary Health City in Bengaluru or regional superspeciality centres across India.",
    ],
    heroMetrics: [
      { value: "5 Pillars", label: "Institutional Charter" },
      { value: "45+", label: "Hospitals & Centres" },
      { value: "100%", label: "Protocolized Pathways" },
      { value: "26 Yrs", label: "Clinical Trust" },
    ],
    keyFacts: [
      { label: "Charter", value: "Technology, People & Discipline" },
      { label: "Governance", value: "NH Clinical Governance" },
      { label: "Reading Time", value: "4 min read" },
    ],
    pillars: [
      {
        title: "Clinical & Digital Infrastructure",
        subtitle: "In-House Athma EMR",
        description: "Unified digital medical records and automated safety alerts connect wards, diagnostics, and operation theatres across every unit.",
      },
      {
        title: "Multidisciplinary Clinical Teams",
        subtitle: "Specialists & Nursing Care",
        description: "Full-time salaried clinical boards collaborate across cardiology, oncology, neurology, and critical care without fragmented incentives.",
      },
      {
        title: "Operational Discipline & Compassion",
        subtitle: "Zero Compromise on Ethics",
        description: "Daily clinical outcome reviews and transparent billing ensure high-complexity interventions remain accessible and humane.",
      },
    ],
    impactCallout: {
      title: "Built to Scale Empathy Without Diluting Clinical Rigour",
      body: "Standardized surgical and ICU handoff protocols eliminate administrative friction so clinicians can dedicate more time directly to patient recovery and family communication.",
    },
    ctaLabel: "Find a Specialist",
    ctaHref: "/doctors",
  },
  {
    id: "accessible-tertiary-model",
    slug: "pioneering-accessible-tertiary-care",
    category: "GLOBAL CASE STUDY",
    publishedDate: "Operating Model",
    readTime: "3 min read",
    title: "Breaking Cost Barriers at Global Accreditation Benchmarks",
    excerpt:
      "Combining economies of scale, enterprise JCI quality governance, and smart clinical engineering to democratize world-class medicine.",
    author: "Narayana Health Network",
    image: "/images/clinical-library/nh-palette/chest-imaging.webp",
    imageAlt: "A radiologist reviewing coronary images",
    highlights: [
      "First Indian hospital group awarded JCI Enterprise Accreditation",
      "Cross-subsidized care pathways protecting underserved families",
      "CAP & NABL accredited pathology networks ensuring diagnostic accuracy",
    ],
    bodyParagraphs: [
      "World-class medical intervention has historically been priced out of reach for most families. From day one, Narayana Health engineered an operating model anchored in clinical standardization and scale.",
      "Studied globally by international healthcare forums and universities, our model demonstrates that higher clinical volume elevates surgical proficiency, sharpens outcomes, and brings down per-case consumable and infrastructure costs.",
      "Paired with charitable pediatric heart surgery funding and micro-insurance partnerships, quality healthcare becomes a dependable right rather than a catastrophic financial event.",
    ],
    heroMetrics: [
      { value: "1st in India", label: "JCI Enterprise Group" },
      { value: "CAP & NABL", label: "Lab Accuracy Standards" },
      { value: "30+ TPAs", label: "Cashless Coverage" },
      { value: "Global", label: "Harvard Case Study" },
    ],
    keyFacts: [
      { label: "Model", value: "Accessible Quaternary Care" },
      { label: "Quality Benchmark", value: "JCI Enterprise & CAP" },
      { label: "Reading Time", value: "3 min read" },
    ],
    pillars: [
      {
        title: "Economies of Surgical Scale",
        subtitle: "Focused Clinical Centres",
        description: "High surgical volumes sharpen team proficiency, optimize theatre utilization, and lower consumable costs per patient.",
      },
      {
        title: "Enterprise Quality Governance",
        subtitle: "JCI, NABH & CAP Standards",
        description: "Network-wide infection control, medication safety, and laboratory verification ensure identical clinical benchmarks across cities.",
      },
      {
        title: "Inclusive Care Financing",
        subtitle: "Cross-Subsidy & Foundation Support",
        description: "Structured charitable grants and micro-insurance tie-ups protect families from catastrophic out-of-pocket medical expenses.",
      },
    ],
    impactCallout: {
      title: "Global Outcomes at a Fraction of Conventional Cost",
      body: "Recognized internationally as a blueprint for value-based healthcare delivery, Narayana Health proves that clinical excellence and affordability reinforce each other.",
    },
    ctaLabel: "Explore Our CSR Impact",
    ctaHref: "/csr",
  },
  {
    id: "athma-medhax-digital",
    slug: "athma-medhax-digital-hospital-os",
    category: "DIGITAL HEALTH & AI",
    publishedDate: "HIMSS Stage 6",
    readTime: "3 min read",
    title: "Athma & MedhaX: Engineering the AI-Native Digital Hospital",
    excerpt:
      "How in-house clinical software and predictive analytics earned Narayana Health the Indian subcontinent's first HIMSS AMAM Stage 6 validation.",
    author: "NH HealthTech Innovation",
    image: "/images/clinical-library/nh-palette/report.webp",
    imageAlt: "A clinician reviewing a report",
    highlights: [
      "Real-time early warning alerts inside intensive care units",
      "Zero-paper clinical documentation reducing nursing admin load",
      "Predictive bed allocation & instant digital diagnostic reporting",
    ],
    bodyParagraphs: [
      "Unlike networks relying solely on fragmented third-party software, Narayana Health invested early in engineering Athma—our proprietary hospital information and clinical workflow platform—alongside the MedhaX analytics suite.",
      "By capturing structured telemetry directly at the bedside, specialists receive earlier risk notifications for sepsis, hemodynamic instability, and post-operative recovery milestones.",
      "In 2026, these investments culminated in HIMSS AMAM Stage 6 validation—affirming our transition into an intelligent, proactive clinical organization.",
    ],
    heroMetrics: [
      { value: "Stage 6", label: "HIMSS AMAM Validated" },
      { value: "Real-Time", label: "ICU Risk Telemetry" },
      { value: "100%", label: "Digital Clinical Records" },
      { value: "2026", label: "Enterprise Validation" },
    ],
    keyFacts: [
      { label: "Platform", value: "Athma EMR & MedhaX AI" },
      { label: "Validation", value: "HIMSS AMAM Stage 6" },
      { label: "Reading Time", value: "3 min read" },
    ],
    pillars: [
      {
        title: "Predictive ICU Early Warning",
        subtitle: "MedhaX Clinical Analytics",
        description: "Continuous vital-sign scoring surfaces subtle trends in sepsis or hemodynamic risk hours before conventional escalation.",
      },
      {
        title: "Zero-Paper Bedside Workflows",
        subtitle: "Athma Hospital OS",
        description: "Digital nursing charts, closed-loop medication barcoding, and instant diagnostic sync eliminate transcription delays.",
      },
      {
        title: "Predictive Capacity Planning",
        subtitle: "Seamless Patient Flow",
        description: "Analytics-driven OT scheduling and bed turnover visibility reduce emergency waiting times across busy campuses.",
      },
    ],
    impactCallout: {
      title: "Indian Subcontinent's First HIMSS AMAM Stage 6 Hospital Group",
      body: "Built by clinicians and engineers working side by side, Athma and MedhaX turn bedside data into proactive patient safety.",
    },
    ctaLabel: "Explore Diagnostics",
    ctaHref: "/diagnostics",
  },
  {
    id: "integrated-preventive-ecosystem",
    slug: "one-health-to-aditi-integrated-care",
    category: "PREVENTIVE CARE",
    publishedDate: "Continuum of Care",
    readTime: "3 min read",
    title: "Continuum of Care: From Neighborhood Clinics to Quaternary Hubs",
    excerpt:
      "Bridging preventive screenings, Narayana One Health clinics, and Aditi health financing so families stay healthy before emergencies strike.",
    author: "NH Preventive Care Network",
    image: "/images/clinical-library/nh-palette/remote.webp",
    imageAlt: "A family speaking with a community health worker",
    highlights: [
      "Same-day neighborhood diagnostic & primary physician access",
      "Integrated health financing through Narayana Health Insurance",
      "Seamless digital health records across every clinic and hospital",
    ],
    bodyParagraphs: [
      "Healthcare cannot wait until an emergency room admission. Through Narayana One Health clinics and Narayana Health Insurance Limited (Aditi), we extend clinical continuity directly into urban neighborhoods.",
      "Patients enjoy frictionless access to preventive annual health checkups, chronic diabetes and cardiac management, home sample collection, and unified medical records connected straight to senior quaternary surgeons if intervention is ever needed.",
    ],
    heroMetrics: [
      { value: "Same Day", label: "Diagnostics & Consults" },
      { value: "One Health", label: "Neighborhood Clinics" },
      { value: "Aditi", label: "Health Financing" },
      { value: "Unified", label: "Digital Health Record" },
    ],
    keyFacts: [
      { label: "Care Continuum", value: "Preventive to Quaternary" },
      { label: "Network", value: "One Health & Aditi" },
      { label: "Reading Time", value: "3 min read" },
    ],
    pillars: [
      {
        title: "Neighborhood Preventive Clinics",
        subtitle: "Narayana One Health",
        description: "Accessible primary physicians, chronic disease follow-up, and NABL-grade diagnostic panels close to home.",
      },
      {
        title: "Integrated Health Protection",
        subtitle: "Narayana Health Insurance (Aditi)",
        description: "Coordinated coverage options designed around preventive wellness, outpatient diagnostics, and planned hospital care.",
      },
      {
        title: "Connected Quaternary Escalation",
        subtitle: "One Record Across Campuses",
        description: "Shared clinical histories allow seamless referral from neighbourhood clinics to senior surgical boards without repeat testing.",
      },
    ],
    impactCallout: {
      title: "Shifting Care From Reactive Emergencies to Lifelong Wellness",
      body: "Connecting neighborhood clinics, preventive diagnostics, and quaternary hospitals under one digital record keeps families protected at every stage.",
    },
    ctaLabel: "View Health Packages",
    ctaHref: "/health-packages",
  },
];

export function getAboutOverviewStoryBySlug(slug: string): AboutOverviewStory | undefined {
  return ABOUT_OVERVIEW_STORIES.find((story) => story.slug === slug);
}

const badges = {
  jci: "/accreditations/jci-new.png",
  guinness: "/accreditations/gwr.webp",
  cap: "/accreditations/cap-clean.png",
  news18: "/accreditations/news18.webp",
  ahpi: "/accreditations/ahpi.webp",
};

export const ABOUT_HONOURS_ITEMS: AboutHonourItem[] = [
  {
    id: "himss-amam-6",
    category: "Global Accreditations",
    year: "2026",
    title: "HIMSS AMAM Stage 6 Analytics Validation",
    issuingBody: "Healthcare Information & Management Systems Society",
    unitLocation: "Enterprise Network-Wide",
    summary:
      "Became the first hospital group in India and the Indian subcontinent—and second in Asia-Pacific under the updated standard—to achieve Stage 6 validation for AI and predictive clinical analytics.",
    citation: "International Digital Maturity Benchmark · Clinical Telemetry & Predictive Care",
    metricCallout: "1st in Subcontinent",
  },
  {
    id: "jci-enterprise",
    category: "Global Accreditations",
    year: "2023",
    title: "Joint Commission International (JCI) Enterprise Accreditation",
    issuingBody: "Joint Commission International, USA",
    unitLocation: "India & Cayman Islands Group",
    summary:
      "Awarded India's first JCI Enterprise Accreditation—and sixth globally—certifying unified institutional governance, patient safety, and surgical infection control across the network.",
    citation: "Gold Seal of Global Patient Safety · Network-Wide Enterprise Survey",
    badgeImage: badges.jci,
    badgeAlt: "Joint Commission International accreditation seal",
    metricCallout: "1st Group in India",
  },
  {
    id: "guinness-ecg",
    category: "Clinical Records",
    year: "2023",
    title: "Guinness World Record — Most ECGs in 24 Hours",
    issuingBody: "Guinness World Records",
    unitLocation: "Narayana Health City, Bengaluru",
    summary:
      "Conducted an unprecedented 3,797 preventive electrocardiograms in a single day at a single venue, championing early community detection of silent cardiovascular disease.",
    citation: "3,797 Preventive Cardiac Screenings Verified · World Record Milestone",
    badgeImage: badges.guinness,
    badgeAlt: "Guinness World Records",
    metricCallout: "3,797 ECGs / 1 Day",
  },
  {
    id: "cap-accreditation",
    category: "Global Accreditations",
    year: "2023",
    title: "College of American Pathologists (CAP) Laboratory Accreditation",
    issuingBody: "College of American Pathologists",
    unitLocation: "NH Laboratory Services, South India",
    summary:
      "First hospital-based laboratory in South India—and fourth across India—recognized by CAP for stringent molecular, histopathology, and automated diagnostic precision.",
    citation: "CAP Laboratory Excellence Charter · Diagnostic Precision Benchmark",
    badgeImage: badges.cap,
    badgeAlt: "CAP Laboratory Accreditation Logo",
    metricCallout: "1st in South India",
  },
  {
    id: "assam-northeast",
    category: "Network Excellence",
    year: "2023",
    title: "Special Contribution to Assam & North East Healthcare",
    issuingBody: "News18 Northeast Healthcare Excellence Summit",
    unitLocation: "Narayana Superspeciality Hospital, Guwahati",
    summary:
      "Recognized for transforming tertiary oncology, cardiac surgery, renal transplantation, and 24×7 critical emergency triage across Assam and the seven North-Eastern states.",
    citation: "Narayana Superspeciality Hospital Guwahati · Regional Tertiary Leadership",
    badgeImage: badges.news18,
    badgeAlt: "News18",
    metricCallout: "Guwahati Flagship",
  },
  {
    id: "et-ahpi-clinical",
    category: "Clinical Records",
    year: "2024",
    title: "ET HealthWorld & AHPI Excellence in Surgical & Nursing Care",
    issuingBody: "Economic Times HealthWorld & AHPI India",
    unitLocation: "Delhi NCR & Bengaluru Network",
    summary:
      "Conferred national awards for excellence in robotic surgical care, oncology nursing outcomes, and compassionate operational stewardship across multi-specialty flagship units.",
    citation: "Multi-Unit National Clinical & Nursing Excellence Honours",
    badgeImage: badges.ahpi,
    badgeAlt: "Association of Healthcare Providers India",
    metricCallout: "Multi-Unit National Winner",
  },
];

// The orbit is a curated selection. The annual list also covers honours without medals.
// 2022–23: https://www.narayanahealth.org/about-us (Honours and Recognition, year tabs)
// 2024–25: Narayana Hrudayalaya Limited, Annual Report 2024–25, pp. 8–9 and 39–42.
// 2026: Narayana Health's HIMSS AMAM Stage 6 announcement, 11 June 2026.
export const ABOUT_HONOURS_ARCHIVE = [
  {
    year: "2026",
    entries: [
      {
        artwork: "himss-amam-6",
        title: "HIMSS AMAM Stage 6",
        summary: "Narayana Health was the first hospital group in the Indian subcontinent to reach Stage 6 under the updated HIMSS healthcare analytics framework.",
      },
    ],
  },
  {
    year: "2025",
    entries: [
      {
        artwork: badges.ahpi,
        title: "Excellence in Digital Health",
        summary: "Narayana Health’s Katra hospital won the digital health category at the Awards for Excellence in Healthcare.",
      },
      {
        artwork: "/accreditations/cahocon-2025.jpg",
        title: "Best Practice in Clinical Services",
        summary: "Kolkata’s Rabindranath Tagore International Institute of Cardiac Sciences received this honour at CAHOCON 2025.",
      },
    ],
  },
  {
    year: "2024",
    entries: [
      {
        artwork: "/accreditations/best-healthcare-brands-2024.jpg",
        title: "India’s Best Healthcare Brands",
        summary: "ET Edge named Narayana Health one of India’s Best Healthcare Brands for 2024.",
      },
      {
        artwork: "/accreditations/healthcare-changemakers-2024.jpg",
        title: "Healthcare Changemakers Award",
        summary: "Dharamshila Narayana Hospital in Delhi received the 2024 Healthcare Changemakers Award.",
      },
    ],
  },
  {
    year: "2023",
    entries: [
      {
        artwork: "/accreditations/sap-ace-2023.webp",
        title: "Winning the Way Forward",
        summary: "Narayana Health won the Best Human Experience Management Award at the SAP ACE Awards.",
      },
      {
        artwork: badges.jci,
        title: "Gold Standard in Health Care",
        summary: "Narayana Health became India’s first hospital group to earn Joint Commission International (JCI) Enterprise Accreditation.",
      },
      {
        artwork: badges.guinness,
        title: "Guinness World Record",
        summary: "On 21 September 2023, Narayana Health set a world record for the most ECG screenings in 24 hours at a single venue.",
      },
      {
        artwork: "/accreditations/guwahati-awards-2023.jpg",
        title: "Excellence in Patient Safety",
        summary: "Narayana Superspeciality Hospital, Guwahati, received this award at the Northeast Healthcare Excellence Summit.",
      },
      {
        artwork: badges.news18,
        title: "Special Contribution to Assam & North East Healthcare",
        summary: "The Northeast Healthcare Excellence Summit honoured Narayana Superspeciality Hospital, Guwahati, for its work across the region.",
      },
      {
        artwork: badges.cap,
        title: "CAP Laboratory Accreditation",
        summary: "Narayana Health’s laboratory was the first hospital laboratory in South India to earn accreditation from the College of American Pathologists.",
      },
    ],
  },
  {
    year: "2022",
    entries: [
      {
        artwork: "/accreditations/times-of-india.png",
        title: "Excellence in Cardiology",
        summary: "The Times of India’s Rajasthan Health Icons recognised Narayana Health for cardiology, cardiac surgery and multispeciality care.",
      },
      {
        artwork: "/accreditations/jaipur-2022.jpg",
        title: "Best Multispeciality Hospital in Rajasthan",
        summary: "Narayana Health received this distinction at the Rajasthan Healthcare Summit and Doctors’ Awards.",
      },
    ],
  },
] as const;
