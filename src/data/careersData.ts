export interface CareerRoleItem {
  id: string;
  title: string;
  department: string;
  departmentSlug: "medical" | "nursing" | "allied" | "tech" | "operations" | "research";
  experienceLevel: "fresher" | "experienced";
  location: string;
  city: string;
  hospital: string;
  experience: string;
  type: "Full Time" | "Fellowship" | "Contract";
  overview: string;
  highlights: string[];
}

export interface CareerShowcaseCardItem {
  id: string;
  indexLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  targetSectionId: string;
  experienceFilter?: "all" | "fresher" | "experienced";
  image: string;
  imageAlt: string;
}

export const CAREERS_SHOWCASE_CARDS: CareerShowcaseCardItem[] = [
  {
    id: "about-narayana-health",
    indexLabel: "01",
    eyebrow: "OUR PURPOSE & HERITAGE",
    title: "About Narayana Health",
    description:
      "Founded in 2000 by Dr. Devi Prasad Shetty, Narayana Health brings together compassionate medicine, high-volume clinical mastery, and frugal innovation across 25+ hospitals so quality healthcare reaches every corner of India.",
    ctaLabel: "Explore",
    targetSectionId: "open-roles",
    image: "/images/careers/showcase_about_nh.jpg",
    imageAlt: "Doctors collaborating inside the sunlit modern atrium at Narayana Health",
  },
  {
    id: "freshers-jobs",
    indexLabel: "02",
    eyebrow: "EARLY CAREERS & FELLOWSHIPS",
    title: "Freshers Jobs",
    description:
      "Begin your career alongside India's finest clinicians and technologists. Structured DNB residencies, graduate nursing fellowships, allied health rotations, and digital health cohorts designed with hands-on mentorship from day one.",
    ctaLabel: "Explore",
    targetSectionId: "open-roles",
    experienceFilter: "fresher",
    image: "/images/careers/showcase_freshers.jpg",
    imageAlt: "Young medical residents and nursing graduates collaborating with a senior mentor",
  },
  {
    id: "experienced-jobs",
    indexLabel: "03",
    eyebrow: "SPECIALISTS & LEADERSHIP",
    title: "Experienced Jobs",
    description:
      "Step into high-complexity tertiary care with clinical autonomy, robotic surgical suites, and multi-disciplinary tumour and heart boards — or lead large-scale hospital operations and healthcare engineering platforms.",
    ctaLabel: "Explore",
    targetSectionId: "open-roles",
    experienceFilter: "experienced",
    image: "/images/careers/showcase_experienced.jpg",
    imageAlt: "Senior medical specialists reviewing high-resolution clinical imaging together",
  },
];

export interface CulturePillarItem {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  stat: string;
  statLabel: string;
  iconName: string;
}

export interface CareerStreamItem {
  id: string;
  title: string;
  count: string;
  description: string;
  keySpecialities: string[];
}

export const NH_CAREER_STATS = [
  {
    value: "18,000+",
    label: "Dedicated professionals\nacross clinical & operational domains.",
  },
  {
    value: "25+",
    label: "Hospitals nationwide\nwith tertiary infrastructure.",
  },
  {
    value: "2.5M+",
    label: "Patients healed yearly\nwith empathetic excellence.",
  },
  {
    value: "40+",
    label: "Specialised clinical\nand research disciplines.",
  },
];

export const CULTURE_PILLARS: CulturePillarItem[] = [
  {
    id: "clinical-excellence",
    eyebrow: "PIONEERING MEDICINE",
    title: "Clinical Autonomy & High-Volume Surgical Prowess",
    description: "At Narayana Health, clinicians are empowered with decision-making autonomy and access to complex tertiary case-mix. From beating-heart CABGs to paediatric liver transplants and robotic surgeries, our teams set clinical benchmarks globally.",
    stat: "100K+",
    statLabel: "Complex surgeries performed annually",
    iconName: "Stethoscope",
  },
  {
    id: "frugal-innovation",
    eyebrow: "RE-IMAGINING ACCESS",
    title: "Technology That Lowers the Cost of Care",
    description: "Founded on the conviction that high-quality medicine must be affordable, our multidisciplinary teams pioneer digital health systems, automated EHR workflows, and data-driven protocols that eliminate waste and expand access.",
    stat: "30+",
    statLabel: "Years of pioneering affordable care",
    iconName: "Cpu",
  },
  {
    id: "continuous-academics",
    eyebrow: "ACADEMIC GROWTH",
    title: "Residencies, Fellowships & Clinical Research",
    description: "With accredited DNB programs, university-recognized post-doctoral fellowships, and a state-of-the-art simulation laboratory, learning is woven into the daily rhythm of clinical practice at every hospital campus.",
    stat: "500+",
    statLabel: "Post-graduate clinical scholars trained",
    iconName: "GraduationCap",
  },
  {
    id: "compassionate-culture",
    eyebrow: "HUMAN-CENTRIC",
    title: "Empathy, Wellness & Family-Centric Support",
    description: "Caring for patients begins with caring for our teams. We offer comprehensive family medical coverage, subsidized healthcare, mental well-being assistance, parental support, and merit-based career advancement.",
    stat: "18K+",
    statLabel: "Colleagues thriving across India",
    iconName: "HeartPulse",
  },
];

export const CAREER_STREAMS: CareerStreamItem[] = [
  {
    id: "medical",
    title: "Doctors & Super-Specialists",
    count: "45+ Openings",
    description: "Join leading consultants in Cardiology, Oncology, Neurology, Orthopaedics, Organ Transplants, and Paediatrics with access to da Vinci robotic suites and dedicated critical care ICUs.",
    keySpecialities: ["Cardiothoracic Surgery", "Medical & Surgical Oncology", "Neurosciences", "Transplant Medicine", "Paediatric Critical Care"],
  },
  {
    id: "nursing",
    title: "Nursing & Critical Care",
    count: "120+ Openings",
    description: "Work in NABH/JCI-accredited tertiary intensive care units, modern cath labs, and specialized day-care infusion suites with continuous clinical laddering and mentorship.",
    keySpecialities: ["CT-ICU & CCU", "Oncology Nursing", "Neonatal ICU", "OT Scrub & Anaesthesia", "Emergency Triage"],
  },
  {
    id: "allied",
    title: "Allied Health & Diagnostics",
    count: "35+ Openings",
    description: "Operate high-resolution 256-slice CT scanners, digital PET-CT, molecular genomics sequencers, cardiac perfusion units, and clinical laboratories.",
    keySpecialities: ["Perfusion Technology", "Radiology & Imaging", "Medical Physics", "Dialysis Technology", "Clinical Embryology"],
  },
  {
    id: "tech",
    title: "Digital Health & Engineering",
    count: "28+ Openings",
    description: "Build healthcare's operating system: developing tele-health pipelines, clinical AI models, patient app experiences, and hospital data intelligence platforms.",
    keySpecialities: ["Full-Stack Engineering", "Health Data Science & AI", "Product Management", "Cybersecurity", "Cloud Infrastructure"],
  },
  {
    id: "operations",
    title: "Hospital Operations & Administration",
    count: "40+ Openings",
    description: "Lead supply chain optimizations, quality accreditations, international patient services, patient experience, and multi-facility clinical operations.",
    keySpecialities: ["Hospital Administration", "Patient Experience", "Quality & Compliance", "Supply Chain", "Corporate Development"],
  },
  {
    id: "research",
    title: "Clinical Research & Academics",
    count: "15+ Openings",
    description: "Drive multi-centre clinical trials, genomic epidemiology studies, biomaterials testing, and academic publications in international medical journals.",
    keySpecialities: ["Clinical Trials Coordination", "Genomics Research", "Biostatistics", "Medical Writing", "Bioethics"],
  },
];

export const OPEN_ROLES: CareerRoleItem[] = [
  {
    id: "role-1",
    title: "Consultant - Interventional Cardiologist",
    department: "Cardiology & Vascular Sciences",
    departmentSlug: "medical",
    experienceLevel: "experienced",
    location: "Narayana Institute of Cardiac Sciences, Bengaluru",
    city: "Bengaluru",
    hospital: "Narayana Institute of Cardiac Sciences",
    experience: "3 - 7 Years Post-DM/DNB",
    type: "Full Time",
    overview: "Lead primary coronary interventions, complex bifurcation angioplasties, and structural heart catheterizations in our 24x7 hybrid cath lab facility.",
    highlights: ["State-of-the-art Philips Azurion biplane cath labs", "High volume primary PCI and transradial cases", "Collaborative heart board with senior CTVS surgeons"],
  },
  {
    id: "role-2",
    title: "Senior Staff Nurse - Cardiothoracic ICU (CT-ICU)",
    department: "Nursing & Critical Care",
    departmentSlug: "nursing",
    experienceLevel: "experienced",
    location: "Rabindranath Tagore International Institute, Kolkata",
    city: "Kolkata",
    hospital: "RTIICS, Kolkata",
    experience: "2 - 5 Years ICU Experience",
    type: "Full Time",
    overview: "Deliver post-operative hemodynamic monitoring, ventilatory weaning, and intra-aortic balloon pump (IABP/ECMO) support for cardiac surgery patients.",
    highlights: ["1:1 nurse-to-patient critical care ratio", "Advanced ECMO & VAD clinical training", "JCI-standard infection control protocols"],
  },
  {
    id: "role-3",
    title: "Fellowship in Paediatric Cardiac Surgery",
    department: "Paediatric Sciences",
    departmentSlug: "medical",
    experienceLevel: "fresher",
    location: "Mazumdar Shaw Medical Centre, Bengaluru",
    city: "Bengaluru",
    hospital: "Mazumdar Shaw Medical Centre",
    experience: "0 - 2 Years Post-MCh/DNB (Freshers Welcome)",
    type: "Fellowship",
    overview: "Structured 2-year super-speciality fellowship program covering congenital neonatal reconstructions, arterial switch operations, and Fontan pathways.",
    highlights: ["Mentorship by pioneering paediatric cardiac surgeons", "Highest volume congenital cardiac surgery centre in South Asia", "Clinical research publication mentorship"],
  },
  {
    id: "role-9",
    title: "Graduate Staff Nurse Trainee - Critical Care",
    department: "Nursing & Critical Care",
    departmentSlug: "nursing",
    experienceLevel: "fresher",
    location: "Narayana Health City, Bengaluru",
    city: "Bengaluru",
    hospital: "Narayana Health City",
    experience: "0 - 1 Year (B.Sc / GNM Freshers)",
    type: "Full Time",
    overview: "Join our structured 6-month clinical induction and simulation training programme across cardiac, oncology, and general ICU wards with dedicated nurse preceptors.",
    highlights: ["Paid clinical preceptorship & ICU certification", "Subsidised accommodation & clinical uniform support", "Fast-track clinical ladder to Senior Critical Care Nurse"],
  },
  {
    id: "role-10",
    title: "Junior Resident - Emergency & General Medicine",
    department: "Emergency & Acute Care",
    departmentSlug: "medical",
    experienceLevel: "fresher",
    location: "Narayana MultiSpeciality Hospital, Jaipur",
    city: "Jaipur",
    hospital: "Narayana MultiSpeciality Hospital",
    experience: "0 - 1 Year Post-MBBS (Freshers)",
    type: "Full Time",
    overview: "Gain high-impact frontline clinical experience managing acute triage, trauma stabilization, and inpatient rounds under senior consultants.",
    highlights: ["Hands-on ACLS & ATLS clinical protocols", "Structured academic case reviews & DNB preparation", "24x7 senior consultant supervision"],
  },
  {
    id: "role-11",
    title: "Associate Software Engineer - Digital Health Cohort",
    department: "Technology & Product Engineering",
    departmentSlug: "tech",
    experienceLevel: "fresher",
    location: "NH Tech Innovation Hub, Bengaluru",
    city: "Bengaluru",
    hospital: "Corporate Innovation Hub",
    experience: "0 - 1 Year (B.Tech / B.E. Freshers)",
    type: "Full Time",
    overview: "Build next-generation patient mobile apps, doctor consultation tools, and clinical analytics dashboards alongside staff engineers and clinicians.",
    highlights: ["Rotational mentorship across frontend, backend & AI teams", "Ship code serving 2.5M+ patients across India", "Modern TypeScript, Next.js, Go & cloud stack"],
  },
  {
    id: "role-4",
    title: "Senior Medical Physicist - Radiation Oncology",
    department: "Oncology & Diagnostic Physics",
    departmentSlug: "allied",
    experienceLevel: "experienced",
    location: "Dharamshila Narayana Super Speciality Hospital, Delhi NCR",
    city: "Delhi NCR",
    hospital: "Dharamshila Narayana Super Speciality Hospital",
    experience: "4 - 8 Years Clinical Experience",
    type: "Full Time",
    overview: "Oversee dosimetry, linear accelerator QA, IMRT/IGRT treatment planning, stereotactic body radiation (SBRT), and brachytherapy protocols.",
    highlights: ["Varian TrueBeam & Elekta Versa HD linear accelerators", "Sub-millimetre stereotactic radiosurgery workflows", "Continuous professional development sponsorship"],
  },
  {
    id: "role-5",
    title: "Staff Software Engineer - Digital Health Platform",
    department: "Technology & Product Engineering",
    departmentSlug: "tech",
    experienceLevel: "experienced",
    location: "NH Tech Innovation Hub, Bengaluru",
    city: "Bengaluru",
    hospital: "Corporate Innovation Hub",
    experience: "5 - 9 Years (React, Node, Go, AWS)",
    type: "Full Time",
    overview: "Architect microservices and real-time clinical workflows for the NH Care platform powering digital consultations, lab results, and in-hospital workflows for millions.",
    highlights: ["High-scale healthcare engineering serving 2.5M+ patients", "Modern cloud-native tech stack (Next.js, Go, Kubernetes)", "Direct impact on clinical care delivery speed"],
  },
  {
    id: "role-6",
    title: "Clinical Embryologist",
    department: "Reproductive Medicine & Genetics",
    departmentSlug: "allied",
    experienceLevel: "experienced",
    location: "Narayana MultiSpeciality Hospital, Ahmedabad",
    city: "Ahmedabad",
    hospital: "Narayana MultiSpeciality Hospital",
    experience: "3 - 6 Years",
    type: "Full Time",
    overview: "Perform micromanipulation (ICSI), blastocyst culture, vitrification of gametes/embryos, and pre-implantation genetic testing protocols.",
    highlights: ["Class 10,000 cleanroom IVF lab infrastructure", "Laser-assisted hatching and PGT-A biopsy systems", "Multidisciplinary reproductive oncology coordination"],
  },
  {
    id: "role-7",
    title: "Hospital Operations Manager - Patient Care Services",
    department: "Operations & Patient Experience",
    departmentSlug: "operations",
    experienceLevel: "experienced",
    location: "Narayana MultiSpeciality Hospital, Jaipur",
    city: "Jaipur",
    hospital: "Narayana MultiSpeciality Hospital",
    experience: "5 - 8 Years (MHA / MBA)",
    type: "Full Time",
    overview: "Lead outpatient clinic turnaround times, inpatient admission workflows, bed management, and customer satisfaction metrics across operational touchpoints.",
    highlights: ["Leadership opportunity overseeing 300+ bed facility", "Structured lean six-sigma operational frameworks", "Direct reporting to Zonal Operations Director"],
  },
  {
    id: "role-8",
    title: "Clinical Research Coordinator - Oncology Trials",
    department: "Clinical Research & Academics",
    departmentSlug: "research",
    experienceLevel: "experienced",
    location: "Mazumdar Shaw Medical Centre, Bengaluru",
    city: "Bengaluru",
    hospital: "Mazumdar Shaw Medical Centre",
    experience: "2 - 5 Years (GCP Certified)",
    type: "Full Time",
    overview: "Coordinate Phase II/III global oncology clinical trials, ethics committee documentation, patient consent protocols, and molecular biological sample logistics.",
    highlights: ["Affiliation with Mazumdar Shaw Cancer Centre", "Collaboration with international pharmaceutical sponsors", "Comprehensive GCP clinical audit exposure"],
  },
];

export const EMPLOYEE_TESTIMONIALS = [
  {
    quote: "Working at Narayana Health has given me the clinical scope and volume to master complex congenital heart surgeries. The unwavering support from Dr. Shetty and the multidisciplinary teams makes every single life saved deeply meaningful.",
    author: "Dr. Ashley D'Souza",
    role: "Senior Consultant - Paediatric Cardiothoracic Surgery",
    hospital: "Narayana Health City, Bengaluru",
    image: "/assets/doctor_1.png",
  },
  {
    quote: "The culture here is built on clinical honesty, safety, and constant learning. We are encouraged to expand our skills, lead patient advocacy, and work alongside the best surgical minds in the country.",
    author: "Sister Priya Nair",
    role: "Head of Nursing - Critical Care & CT-ICU",
    hospital: "RTIICS, Kolkata",
    image: "/assets/doctor_2.png",
  },
  {
    quote: "Building technology for healthcare isn't like normal SaaS. At Narayana Health, every line of code we ship helps a doctor make faster decisions or a patient in a rural town access specialist tele-consultation seamlessly.",
    author: "Arjun Venkataraman",
    role: "Head of Engineering - Digital Health",
    hospital: "NH Innovation Hub, Bengaluru",
    image: "/assets/doctor_3.png",
  },
];

export interface CareerRoleDetailData {
  role: CareerRoleItem;
  slug: string;
  jobPurpose: string;
  responsibilities: string[];
  candidateRequirements: string[];
  similarTags: Array<{ label: string; href: string }>;
}

export function getCareerRoleSlug(role: Pick<CareerRoleItem, "id" | "title">): string {
  return role.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const DEPT_RESPONSIBILITIES: Record<CareerRoleItem["departmentSlug"], string[]> = {
  medical: [
    "Deliver comprehensive inpatient, outpatient, and procedural clinical care in adherence to Narayana Health's evidence-based clinical pathways.",
    "Collaborate actively in multidisciplinary clinical boards (Heart Board / Tumour Board / Critical Care reviews) for complex tertiary cases.",
    "Maintain 100% accurate electronic health records (HIS/EMR), operative notes, discharge summaries, and NABH/JCI clinical quality documentation.",
    "Guide and mentor junior residents, fellows, and clinical nursing teams during rounds, procedures, and academic case discussions.",
    "Communicate treatment plans, clinical outcomes, and informed consent empathetically and transparently with patients and their families.",
  ],
  nursing: [
    "Provide continuous, high-acuity bedside nursing care, hemodynamic monitoring, and clinical documentation in HIS with 100% accuracy.",
    "Administer medications, IV infusions, and critical care interventions strictly following NABH/JCI patient safety and infection-control protocols.",
    "Coordinate seamlessly with attending consultants, intensivists, and allied health teams during shift handovers and acute clinical escalations.",
    "Educate patients and family caregivers on post-procedure recovery, medication adherence, and home-care warning signs prior to discharge.",
    "Participate in regular clinical audits, simulation drills, and quality improvement initiatives across the nursing unit.",
  ],
  allied: [
    "Execute specialized diagnostic, laboratory, or therapeutic protocols with precision, strict quality control, and 100% accuracy in HIS reporting.",
    "Maintain calibration, daily quality assurance checks, and preventive maintenance logs for high-precision clinical equipment and cleanroom systems.",
    "Verify patient identification, sample integrity, and regulatory compliance documentation at every stage of the diagnostic or lab workflow.",
    "Coordinate directly with consulting specialists to deliver timely reports and support complex multidisciplinary case planning.",
    "Uphold strict biosafety, radiation/cleanroom safety, and NABL/NABH accreditation standards across all laboratory and clinical procedures.",
  ],
  tech: [
    "Design, build, and maintain reliable, low-latency digital health applications and services powering clinical care and patient journeys.",
    "Collaborate with doctors, hospital operations leaders, product managers, and designers to translate clinical workflows into intuitive software.",
    "Ensure strict healthcare data security, privacy compliance, observability, and high availability across production services.",
    "Write clean, well-tested, maintainable code and participate actively in architecture reviews and peer code reviews.",
    "Monitor real-world system performance and iterate rapidly to reduce turnaround times for patients and clinicians across 25+ hospitals.",
  ],
  operations: [
    "Oversee daily outpatient, inpatient, and patient-care operational workflows to ensure minimal wait times and seamless patient experiences.",
    "Track key operational KPIs, bed turnover, billing/TPA coordination, and service quality metrics across hospital departments.",
    "Coordinate with clinical heads, nursing supervisors, and support services to resolve escalations promptly and empathetically.",
    "Drive lean process improvements, NABH/JCI operational audit readiness, and standard operating procedure compliance.",
    "Prepare weekly operational dashboards and performance reports for hospital leadership and zonal operations teams.",
  ],
  research: [
    "Coordinate clinical trial protocols, ethics committee submissions, informed consent processes, and regulatory documentation with 100% accuracy.",
    "Manage patient screening logs, study visit schedules, biological sample logistics, and electronic case report forms (eCRF).",
    "Liaise directly with principal investigators, clinical sponsors, monitors, and hospital departments to uphold ICH-GCP compliance.",
    "Maintain audit-ready Trial Master Files (TMF) and ensure timely reporting of safety events and protocol milestones.",
    "Support biostatistical data curation and academic manuscript preparation for peer-reviewed medical publications.",
  ],
};

const DEPT_LABEL_MAP: Record<CareerRoleItem["departmentSlug"], string> = {
  medical: "Doctors & Specialists",
  nursing: "Nursing & Critical Care",
  allied: "Allied Health & Diagnostics",
  tech: "Digital Health & IT",
  operations: "Hospital Operations",
  research: "Clinical Research",
};

export function getCareerRoleDetailData(slug: string): CareerRoleDetailData {
  const normalized = slug.toLowerCase();
  const role =
    OPEN_ROLES.find((r) => getCareerRoleSlug(r) === normalized || r.id === normalized) ||
    OPEN_ROLES[0];

  const roleSpecificResponsibilities = [
    ...role.highlights.map((h) => `Deliver excellence across: ${h}.`),
    ...DEPT_RESPONSIBILITIES[role.departmentSlug],
  ].slice(0, 6);

  const candidateRequirements: string[] = [
    `Relevant clinical, academic, or professional qualification and ${role.experience} in ${role.department}.`,
    "Strong verbal and written communication skills with the ability to comprehend instructions given by supervisors and department heads clearly.",
    "Ability to provide accurate, empathetic, and tactful explanations to patients, families, and multidisciplinary colleagues.",
    "Demonstrated problem-solving and clinical/operational decision-making ability with sound independent judgment.",
    "Able to work accurately with high attention to detail and minimal supervision in a fast-paced tertiary hospital environment.",
    "Ability to comprehend written clinical/operational protocols issued by senior consultants and departmental leadership.",
    "Ability to plan and organize daily work schedules effectively while maintaining strict turnaround and quality standards.",
    "Strong affinity to work collaboratively in multidisciplinary teams, paired with enthusiasm and open-mindedness.",
  ];

  const expLabel =
    role.experienceLevel === "fresher" ? "Freshers & Fellowships" : "Experienced Jobs";

  return {
    role,
    slug: getCareerRoleSlug(role),
    jobPurpose: role.overview,
    responsibilities: roleSpecificResponsibilities,
    candidateRequirements,
    similarTags: [
      {
        label: DEPT_LABEL_MAP[role.departmentSlug],
        href: `/careers?dept=${encodeURIComponent(role.departmentSlug)}#open-roles`,
      },
      {
        label: expLabel,
        href: `/careers?level=${encodeURIComponent(role.experienceLevel)}#open-roles`,
      },
      {
        label: `${role.city} Openings`,
        href: `/careers?city=${encodeURIComponent(role.city)}#open-roles`,
      },
    ],
  };
}

export function getSimilarCareerRoles(currentRole: CareerRoleItem, limit = 3): CareerRoleItem[] {
  const others = OPEN_ROLES.filter((r) => r.id !== currentRole.id);
  const scored = others.sort((a, b) => {
    const scoreA =
      (a.departmentSlug === currentRole.departmentSlug ? 2 : 0) +
      (a.experienceLevel === currentRole.experienceLevel ? 1 : 0);
    const scoreB =
      (b.departmentSlug === currentRole.departmentSlug ? 2 : 0) +
      (b.experienceLevel === currentRole.experienceLevel ? 1 : 0);
    return scoreB - scoreA;
  });
  return scored.slice(0, limit);
}


