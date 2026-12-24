export interface CsrHeroData {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  stats: {
    label: string;
    value: string;
    description: string;
  }[];
}

export interface CsrEditorialItem {
  id: string;
  title: string;
  category: string;
  date: string;
  fileSize: string;
  downloadUrl: string;
  image: string;
  description: string;
}

export interface CsrActivityPhoto {
  src: string;
  caption: string;
}

export interface CsrActivityStoryBlock {
  eyebrow: string;
  title: string;
  paragraphs: string[];
  highlights?: string[];
  image: string;
  imageCaption: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export type CsrProgramCategoryId =
  | "health-wellness"
  | "education-support"
  | "neighborhood-broadcasting"
  | "pediatric-cardiac";

export interface CsrActivityAlbum {
  id: string;
  programId: CsrProgramCategoryId;
  featured?: boolean;
  title: string;
  category: "Health Camps" | "Community Drives" | "Paediatric Care" | "Education & Radio";
  location: string;
  leadUnit: string;
  date: string;
  displayDate: string;
  impactNote: string;
  summary: string;
  coverImage: string;
  relatedHref: string;
  relatedLabel: string;
  photos: CsrActivityPhoto[];
  storyBlocks: CsrActivityStoryBlock[];
}

export interface CsrProgramPoint {
  title: string;
  body: string;
  iconName: "camps" | "education" | "school" | "radio" | "heart" | "mobile" | "partnership" | "scholarship";
}

export interface CsrProgramItem {
  id: CsrProgramCategoryId;
  shortTitle: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  imagePosition: "left" | "right";
  points: CsrProgramPoint[];
  statBadge?: {
    number: string;
    label: string;
  };
  modalContent: {
    lead: string;
    paragraphs: string[];
    metrics: { label: string; value: string }[];
  };
}

export const CSR_HERO_DATA: CsrHeroData = {
  eyebrow: "NARAYANA HEALTH CORPORATE SOCIAL RESPONSIBILITY",
  title: "Transforming Communities by Inspiring Hope",
  subtitle: "Healthcare is an unconditional human right. Through proactive rural health camps, grassroots health education, neighborhood broadcasting, and life-saving pediatric cardiac surgery funds, our CSR initiatives empower India's most vulnerable populations.",
  image: "/images/clinical-library/nh-palette/community.webp",
  stats: [
    {
      value: "1.2M+",
      label: "Beneficiaries Touched",
      description: "Patients provided free clinical care, medication, and screenings.",
    },
    {
      value: "350+",
      label: "Rural Health Camps",
      description: "Conducted across deep rural panchayats & underserved belts.",
    },
    {
      value: "15,000+",
      label: "Little Hearts Saved",
      description: "Free and subsidized pediatric cardiac surgeries performed.",
    },
    {
      value: "90.4 FM",
      label: "Community Radio Reach",
      description: "Broadcasting daily public health guidance to 400K+ listeners.",
    },
  ],
};

export const CSR_EDITORIALS_DATA: CsrEditorialItem[] = [
  {
    id: "sambandh-edition-3",
    title: "Sambandh — CSR Newsletter Edition - 3",
    category: "Quarterly Newsletter",
    date: "November 2026",
    fileSize: "3.4 MB",
    downloadUrl: "/csr/editorials/sambandh-edition-3",
    image: "/images/clinical-library/nh-palette/community.webp",
    description: "Milestones in rural oncology screening under Program H.O.P.E., mobile dental clinics, and nutrition support.",
  },
  {
    id: "reinventing-new-normal",
    title: "RE-Inventing New Normal",
    category: "Strategy Whitepaper",
    date: "October 2026",
    fileSize: "4.2 MB",
    downloadUrl: "/csr/editorials/reinventing-new-normal",
    image: "/images/clinical-library/nh-palette/remote.webp",
    description: "Post-pandemic community healthcare framework focusing on decentralized triage and remote tele-consultations.",
  },
  {
    id: "covid-19-safety-recommendations",
    title: "COVID-19 After Lockdown Safety Recommendations",
    category: "Clinical Advisory",
    date: "September 2026",
    fileSize: "2.1 MB",
    downloadUrl: "/csr/editorials/covid-19-safety-recommendations",
    image: "/images/clinical-library/nh-palette/mask.webp",
    description: "Evidence-based 6-month safety and occupational health recommendations by the NH CSR Advisory Council.",
  },
  {
    id: "sambandh-edition-2",
    title: "Sambandh — CSR Newsletter Edition - 2",
    category: "Quarterly Newsletter",
    date: "June 2026",
    fileSize: "2.9 MB",
    downloadUrl: "/csr/editorials/sambandh-edition-2",
    image: "/images/clinical-library/nh-palette/school.webp",
    description: "Special report on Maternal & Obstetric Monitoring (MOM) in rural taluks and school hygiene drives.",
  },
  {
    id: "sambandh-edition-1",
    title: "Sambandh — CSR Newsletter Edition - 1",
    category: "Quarterly Newsletter",
    date: "March 2026",
    fileSize: "2.7 MB",
    downloadUrl: "/csr/editorials/sambandh-edition-1",
    image: "/images/clinical-library/nh-palette/radio.webp",
    description: "Inaugural newsletter detailing grassroot healthcare partnerships and community broadcasting milestones.",
  },
  {
    id: "annual-csr-governance-report",
    title: "Annual CSR Social Impact & Governance Charter",
    category: "Statutory Filing",
    date: "Annual FY 2026",
    fileSize: "5.6 MB",
    downloadUrl: "/csr/editorials/annual-csr-governance-report",
    image: "/images/clinical-library/nh-palette/report.webp",
    description: "Audited social return on investment (SROI), Schedule VII compliance, and community development roadmaps.",
  },
];

export const CSR_PROGRAMS_DATA: CsrProgramItem[] = [

  {
    id: "health-wellness",
    shortTitle: "Health & Wellness",
    eyebrow: "PRIMARY HEALTHCARE & SCREENING",
    title: "Transforming Lives through Health and Wellness",
    description: "Accessible quality care is a fundamental human right. Our primary healthcare drives take world-class clinical capabilities directly into remote villages, urban settlements, and underserved agrarian belts to diagnose illnesses before they turn critical.",
    image: "/images/csr/csr-health-camps.jpg",
    imageAlt: "Doctor conducting a preventive health checkup at a rural community camp",
    imagePosition: "left",
    statBadge: {
      number: "120K+",
      label: "Rural Consultations",
    },
    points: [
      {
        iconName: "camps",
        title: "Community Health Camps",
        body: "Organizing free Health camps in underserved areas, providing medical check-ups, screenings, ECG diagnostics, and consultations.",
      },
      {
        iconName: "education",
        title: "Health Education Programs",
        body: "Conducting workshops and seminars to raise awareness about preventive healthcare, lifestyle diseases, hypertension, and healthy living.",
      },
      {
        iconName: "school",
        title: "School Health Program",
        body: "Conducting workshops and seminars to raise awareness about preventive healthcare, lifestyle diseases, malnutrition, and pediatric eye health.",
      },
    ],
    modalContent: {
      lead: "Narayana Health's Health & Wellness initiatives bridge the critical distance between tertiary medical centers and grassroots rural communities.",
      paragraphs: [
        "In many rural parts of India, access to a qualified physician or essential diagnostic screening requires travelling 40 to 80 kilometers. Narayana Health CSR deploys multidisciplinary medical teams including cardiologists, general physicians, pediatricians, and nurses directly into village panchayats.",
        "Equipped with portable ultrasound scanners, rapid blood-profiling kits, and digital ECG monitors, our camps identify chronic conditions such as rheumatic heart disease, hypertension, diabetes, and oncological lesions at an early, highly treatable stage.",
        "Patients requiring advanced surgical intervention or tertiary hospital treatment are smoothly referred and sponsored through the Narayana Hrudayalaya Foundation hospital network.",
      ],
      metrics: [
        { label: "Free Camps Held", value: "350+ Annual" },
        { label: "Free Medications Dispensed", value: "85,000+ Units" },
        { label: "Primary Referrals", value: "4,200+ Cases" },
        { label: "Districts Covered", value: "18 Districts" },
      ],
    },
  },
  {
    id: "education-support",
    shortTitle: "Education Support",
    eyebrow: "EDUCATION & ALLIED HEALTHCARE",
    title: "Building Bridges of Support through Education",
    description: "Socio-economic well-being is inseparable from educational empowerment. Narayana Health collaborates with government institutions to modernize rural school ecosystems, champion girl child education, and sponsor youth into specialized allied healthcare careers.",
    image: "/images/clinical-library/nh-palette/school.webp",
    imageAlt: "A schoolgirl reading with her teacher",
    imagePosition: "right",
    statBadge: {
      number: "450+",
      label: "Scholarships Granted",
    },
    points: [
      {
        iconName: "partnership",
        title: "Government Partnerships",
        body: "Collaborating with district education authorities to equip government schools with pure drinking water stations, clean sanitation, and digital learning smart-boards.",
      },
      {
        iconName: "scholarship",
        title: "Scholarships for Nursing & Paramedics",
        body: "Providing full tuition and hostel stipends for underprivileged rural girls pursuing degrees in nursing, dialysis technology, and emergency medical care.",
      },
      {
        iconName: "school",
        title: "Youth Health Literacy & STEM Labs",
        body: "Mentoring high-school students through hands-on science workshops, adolescent hygiene guidance, and career pathways in modern clinical medicine.",
      },
    ],
    modalContent: {
      lead: "By providing academic infrastructure and sponsoring vocational healthcare qualifications, we break generational cycles of poverty.",
      paragraphs: [
        "Our educational interventions focus on two parallel tracks: improving baseline learning environments in government schools, and creating sustainable employment by training youth in hospital professions.",
        "Under our flagship Nursing & Paramedic Scholarship, students from marginalized families receive fully funded tuition at accredited medical colleges, along with mentored clinical internships across Narayana Health hospitals.",
        "Upon graduation, over 95% of scholars secure formal hospital employment, transforming their families' economic trajectory while contributing vital healthcare workforce capacity to India.",
      ],
      metrics: [
        { label: "Schools Adopted", value: "42 Schools" },
        { label: "Students Benefited", value: "16,000+" },
        { label: "Nursing Scholars Graduated", value: "450+ Youths" },
        { label: "Placement Rate", value: "98.5%" },
      ],
    },
  },
  {
    id: "neighborhood-broadcasting",
    shortTitle: "Community Radio",
    eyebrow: "COMMUNITY RADIO & TELEHEALTH",
    title: "Neighborhood Broadcasting Initiative — Namma Naadi (90.4 FM)",
    description: "Established in January 2017, Namma Naadi (90.4 FM) is a community radio programme by Narayana Hrudayalaya Foundation, in collaboration with Narayana Health. Serving communities in and around Anekal Taluk, Bengaluru Rural, Namma Naadi delivers reliable public health knowledge directly into homes and farmsteads.",
    image: "/images/clinical-library/nh-palette/radio.webp",
    imageAlt: "A community radio presenter at the studio microphone",
    imagePosition: "left",
    statBadge: {
      number: "400K+",
      label: "Daily Listeners",
    },
    points: [
      {
        iconName: "radio",
        title: "Doctor-Led Live Health Programs",
        body: "Senior Narayana Health clinicians host live interactive call-in shows, answering listener questions on maternal health, child nutrition, and chronic disease.",
      },
      {
        iconName: "education",
        title: "Agrarian Guidance & Weather Bulletins",
        body: "Broadcasting daily agro-climatic advisories, soil health guidance, and government welfare scheme announcements for agrarian families.",
      },
      {
        iconName: "mobile",
        title: "Namma Naadi Mobile Streaming App",
        body: "With the Namma Naadi app, available on Google Play Store, communities can access live streaming of on-air programmes and enjoy podcasts at their convenience.",
      },
    ],
    modalContent: {
      lead: "Namma Naadi (90.4 FM) gives a credible voice to rural public health, dismantling medical superstitions and answering real questions every day.",
      paragraphs: [
        "Operating from its broadcast studio in Bengaluru Rural, Namma Naadi ('Our Pulse') is one of India's premier hospital-run community radio stations. The channel broadcasts 14 hours every single day in Kannada and local dialects.",
        "Listeners can dial into live programs to consult Narayana Health physicians free of charge, discussing everything from pediatric fevers to mental wellness, cardiac symptoms, and first aid.",
        "The station also serves as an emergency communication lifeline during natural disasters and seasonal epidemics, delivering verified clinical advice directly into villages.",
      ],
      metrics: [
        { label: "Broadcast Hours", value: "14 Hrs / Day" },
        { label: "Episodes Aired", value: "8,500+" },
        { label: "Live Callers Answered", value: "32,000+" },
        { label: "App Downloads", value: "50,000+" },
      ],
    },
  },
  {
    id: "pediatric-cardiac",
    shortTitle: "Saving Little Hearts",
    eyebrow: "CRITICAL CHARITABLE INTERVENTIONS",
    title: "Saving Little Hearts & Specialized Charitable Surgeries",
    description: "Dr. Devi Shetty established Narayana Health on the foundational belief that no child should ever be denied cardiac surgery due to lack of family financial resources. Our dedicated CSR surgery corpus provides world-class pediatric interventions completely free of charge.",
    image: "/images/clinical-library/nh-palette/pediatric.webp",
    imageAlt: "A child having a checkup with a parent present",
    imagePosition: "right",
    statBadge: {
      number: "15,000+",
      label: "Heart Surgeries Funded",
    },
    points: [
      {
        iconName: "heart",
        title: "Free Pediatric Congenital Heart Surgeries",
        body: "Full underwriting of complex surgical repairs for conditions such as Tetralogy of Fallot, Ventricular Septal Defects (VSD), and arterial switch procedures.",
      },
      {
        iconName: "mobile",
        title: "Mobile Mammography & Cancer Screening Vans",
        body: "Customized air-conditioned mobile screening buses equipped with low-dose digital mammography, delivering free breast cancer diagnosis to rural women.",
      },
      {
        iconName: "camps",
        title: "Railway Emergency Health Centers",
        body: "Operating 24x7 emergency medical centers at high-traffic railway stations to deliver instantaneous triage, CPR, and stabilization to commuters.",
      },
    ],
    modalContent: {
      lead: "Every child born with a congenital heart defect deserves an equal opportunity to live, play, learn, and grow.",
      paragraphs: [
        "In India, over 200,000 children are born with congenital heart defects every single year. Without timely surgical intervention, more than 25% do not survive their first year. Narayana Health performs the highest volume of pediatric heart surgeries globally.",
        "Through our CSR foundation, children from economically disadvantaged households are identified during district screening camps and admitted directly to our pediatric super-specialty wings.",
        "The foundation covers comprehensive hospitalization, diagnostic tests, intensive care, valve implants, post-surgical medication, and long-term follow-up consultations at zero cost to the family.",
      ],
      metrics: [
        { label: "Pediatric Surgeries", value: "15,000+ Total" },
        { label: "Mobile Mammograms", value: "65,000+ Screened" },
        { label: "Emergency Rail Triage", value: "180,000+ Patients" },
        { label: "Survival Rate", value: "98.7%" },
      ],
    },
  },
];

export const CSR_ACTIVITY_ALBUMS: CsrActivityAlbum[] = [
  {
    id: "raipur-heart-walkathon",
    programId: "health-wellness",
    featured: true,
    title: "Heart-Health Community Walkathon, Raipur",
    category: "Community Drives",
    location: "Raipur, Chhattisgarh",
    leadUnit: "MMI Narayana Multispeciality Hospital, Raipur",
    date: "2026-09-27",
    displayDate: "Sep 2026",
    impactNote: "1,200+ participants",
    summary:
      "MMI Narayana Multispeciality Hospital and student volunteers hosted an early-morning walkathon and free cardiac risk screening drive across Raipur.",
    coverImage: "/images/news-media/raipur-walkathon-volunteers.webp",
    relatedHref: "/csr/health-wellness",
    relatedLabel: "Read Health & Wellness Initiative",
    photos: [
      {
        src: "/images/news-media/raipur-walkathon-volunteers.webp",
        caption: "Hospital volunteers and NSS student coordinators gather beneath the World Heart Day walkathon arch in Raipur.",
      },
      {
        src: "/images/news-media/raipur-walkathon-participants.webp",
        caption: "Local residents, families, and clinicians assemble along the 5 km heart-health awareness course.",
      },
      {
        src: "/images/news-media/raipur-walkathon-students.webp",
        caption: "Youth volunteers distributing preventive blood-pressure and CPR awareness leaflets along the route.",
      },
      {
        src: "/images/news-media/raipur-walkathon.webp",
        caption: "Post-walk community screening booth offering free blood pressure, glucose, and cardiac consultations.",
      },
      {
        src: "/images/news-media/cardiology-discussion.webp",
        caption: "Cardiologists counselling walkathon participants on early lipid checks and daily aerobic habits.",
      },
      {
        src: "/images/csr/csr-health-camps.jpg",
        caption: "On-site vitals registration desk assisting senior citizens with free preventive ECG referrals.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/ecg.webp",
        caption: "Mobile 12-lead ECG triage corner screening finish-line participants for arrhythmia.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/heart.webp",
        caption: "Cardiology educators explaining early signs of coronary artery disease to walkers.",
      },
      {
        src: "/images/news-media/pressure-editorial.webp",
        caption: "Blood pressure check booth recording baseline readings for community residents.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/nutrition.webp",
        caption: "Heart-healthy nutrition guidance desk sharing balanced everyday meal charts.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/community.webp",
        caption: "Follow-up navigation volunteers scheduling subsidised hospital visits for flagged cases.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/rehab.webp",
        caption: "Post-walk cool-down and cardiac-fitness coaching led by hospital physiotherapists.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "Community Mobilisation",
        title: "1,200+ citizens walking together for preventive heart health",
        paragraphs: [
          "Organised jointly with student volunteers from IIIT Naya Raipur and clinical teams from MMI Narayana Multispeciality Hospital, the Raipur Heart-Health Walkathon brought together families, runners, senior citizens, and young adults for a 5 km awareness morning.",
          "Hands-on CPR demonstrations and plain-language warning-sign sessions helped residents recognise early cardiac symptoms before an emergency occurs.",
        ],
        highlights: [
          "1,200+ active walkathon participants across all age groups",
          "Free on-spot blood pressure, blood glucose, and BMI risk assessments",
          "Live bystander CPR training stations led by emergency physicians",
        ],
        image: "/images/news-media/raipur-walkathon-participants.webp",
        imageCaption: "Participants assembling along the early-morning 5 km route in Raipur.",
        ctaLabel: "Explore Health & Wellness",
        ctaHref: "/csr/health-wellness",
      },
      {
        eyebrow: "Clinical Follow-Up",
        title: "Turning public awareness into timely specialist diagnosis",
        paragraphs: [
          "Every resident flagged with elevated blood pressure or irregular cardiac symptoms at the finish-line screening tent received a documented referral card for subsidised 12-lead ECG and cardiologist evaluation at MMI Narayana Hospital.",
          "For corporate and international philanthropic partners, mass awareness drives paired with real diagnostic triage deliver measurable early-detection outcomes.",
        ],
        image: "/images/news-media/cardiology-discussion.webp",
        imageCaption: "Clinicians reviewing screening readings and guiding preventive follow-up care.",
        ctaLabel: "Partner with CSR Desk",
        ctaHref: "/contact-us",
      },
    ],
  },
  {
    id: "electronic-city-ecg-camp",
    programId: "health-wellness",
    featured: true,
    title: "Preventive Heart & ECG Screening Camp",
    category: "Health Camps",
    location: "Electronic City, Bengaluru",
    leadUnit: "Narayana Health City & Electronic City Clinic",
    date: "2026-11-12",
    displayDate: "Nov 2026",
    impactNote: "420+ residents screened",
    summary:
      "Free 12-lead ECG, blood pressure, lipid checks, and on-site cardiologist consultations delivered directly to peri-urban families in Bengaluru.",
    coverImage: "/images/csr/csr-health-camps.jpg",
    relatedHref: "/csr/health-wellness",
    relatedLabel: "Read Health & Wellness Initiative",
    photos: [
      {
        src: "/images/csr/csr-health-camps.jpg",
        caption: "Community nurses registering local residents for free preventive cardiovascular and diabetes checkups.",
      },
      {
        src: "/images/news-media/cardiology-discussion.webp",
        caption: "Narayana Health cardiologists reviewing ECG findings and advising early lifestyle interventions.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/community.webp",
        caption: "One-on-one counselling desk guiding high-risk patients toward subsidised hospital follow-ups.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/ecg.webp",
        caption: "Point-of-care 12-lead ECG station screening working adults and seniors in under five minutes.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/blood-sample.webp",
        caption: "On-site phlebotomy team collecting fasting glucose and lipid samples with digital report delivery.",
      },
      {
        src: "/images/news-media/pressure-editorial.webp",
        caption: "Hypertension monitoring desk demonstrating accurate home blood-pressure tracking to families.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/echo.webp",
        caption: "Portable echocardiography evaluating residents with abnormal ECG readings.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/diabetes.webp",
        caption: "Diabetes and HbA1c counselling station guiding newly diagnosed working adults.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/heart.webp",
        caption: "Preventive cardiology desk mapping modifiable cardiovascular risk factors.",
      },
      {
        src: "/images/news-media/how-to-measure-blood-pressure-at-home.webp",
        caption: "Nurses demonstrating accurate cuff placement for daily blood-pressure self-checks.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/diagnostics.webp",
        caption: "Digital health record desk issuing printed and SMS lab summaries to attendees.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/nutrition.webp",
        caption: "Dietitians advising low-sodium and high-fibre meal habits for heart wellness.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "Preventive Cardiology",
        title: "Bringing hospital-grade cardiac screening into neighbourhood communities",
        paragraphs: [
          "Working-class families and senior residents across Electronic City and neighbouring industrial pockets often postpone routine heart checks due to workday loss and diagnostic costs.",
          "Our mobile camp delivered zero-cost 12-lead ECGs, random blood sugar testing, and direct consultations with Narayana Health cardiologists in a single Sunday morning.",
        ],
        highlights: [
          "420+ residents completed full vitals, glucose, and cardiac triage",
          "38 high-risk individuals fast-tracked for subsidised echocardiography",
          "Digital follow-up reminders scheduled for newly diagnosed hypertensive patients",
        ],
        image: "/images/csr/csr-health-camps.jpg",
        imageCaption: "Clinical volunteers conducting registration and initial triage at the Electronic City camp.",
        ctaLabel: "Read Sambandh Impact Report",
        ctaHref: "/csr/editorials/sambandh-edition-3",
      },
      {
        eyebrow: "Co-Investment Impact",
        title: "Scalable weekend camps designed for corporate & foundation co-funding",
        paragraphs: [
          "Each modular screening camp runs on a transparent per-beneficiary budget covering diagnostics, clinical staffing, and tertiary referral navigation — enabling institutional partners to sponsor monthly drives across underserved urban and rural belts.",
        ],
        image: "/images/clinical-library/nh-palette/cards/community.webp",
        imageCaption: "Follow-up counsellors coordinating hospital visits for families needing specialist care.",
        ctaLabel: "Connect with CSR Desk",
        ctaHref: "/contact-us",
      },
    ],
  },
  {
    id: "rural-mobile-mammography-hope",
    programId: "health-wellness",
    featured: true,
    title: "Program H.O.P.E. Mobile Oncology & Screening Drive",
    category: "Health Camps",
    location: "Bengaluru Rural & Kolar",
    leadUnit: "Mazumdar Shaw Cancer Centre",
    date: "2026-10-24",
    displayDate: "Oct 2026",
    impactNote: "680+ women screened",
    summary:
      "Low-dose mobile mammography and cervical health screening conducted across rural panchayats with free diagnostic follow-up at Mazumdar Shaw Cancer Centre.",
    coverImage: "/images/clinical-library/nh-palette/cards/mammography.webp",
    relatedHref: "/csr/editorials/sambandh-edition-3",
    relatedLabel: "Read Sambandh Edition 3",
    photos: [
      {
        src: "/images/clinical-library/nh-palette/cards/mammography.webp",
        caption: "Female technicians conducting private, low-dose digital mammography screenings inside the mobile bus.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/maternity.webp",
        caption: "Maternal and women’s wellness counselling sessions led by community health navigators.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/oral-care.webp",
        caption: "Paired preventive oral oncology and dental hygiene checks offered during the same panchayat visit.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/community.webp",
        caption: "Village women gathering for awareness sessions on early signs of breast and cervical cancer.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/diagnostics.webp",
        caption: "Digital imaging review transmitted securely to senior oncology radiologists in Bengaluru.",
      },
      {
        src: "/images/news-media/caregiver-conversation.webp",
        caption: "Compassionate post-screening guidance supporting women and family caregivers with next steps.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/blood-sample.webp",
        caption: "Haemoglobin and anaemia screening paired with rural women’s oncology checkups.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/scan.webp",
        caption: "High-resolution diagnostic review preparing rapid same-week clinical reports.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/nutrition.webp",
        caption: "Community nutritionists sharing iron-rich meal guidance with rural mothers.",
      },
      {
        src: "/images/csr/csr-health-camps.jpg",
        caption: "General physician consultation booth reviewing wellness histories for village families.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/infusion.webp",
        caption: "Oncology nurse navigators explaining zero-cost referral support at Mazumdar Shaw Cancer Centre.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/report.webp",
        caption: "Confidential diagnostic report handover and follow-up appointment scheduling.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "Program H.O.P.E.",
        title: "Closing the rural early-detection gap in women’s oncology",
        paragraphs: [
          "Late-stage presentation accounts for a majority of preventable breast and cervical cancer mortality in rural India. Program H.O.P.E. brings an all-female screening team and low-dose digital mammography directly into village panchayats.",
          "Privacy, local-language counselling, and trusted female navigators remove stigma and dramatically raise repeat participation.",
        ],
        highlights: [
          "680+ rural women screened across 9 village panchayats",
          "Same-week radiologist review by Mazumdar Shaw Cancer Centre specialists",
          "Zero-cost biopsy confirmation and surgical pathway for eligible families",
        ],
        image: "/images/clinical-library/nh-palette/cards/mammography.webp",
        imageCaption: "Private digital mammography screening inside the Program H.O.P.E. mobile unit.",
        ctaLabel: "Read Sambandh Edition 3",
        ctaHref: "/csr/editorials/sambandh-edition-3",
      },
      {
        eyebrow: "Whole-Family Care",
        title: "Pairing oncology screening with oral health & anaemia checks",
        paragraphs: [
          "During every panchayat stop, allied health teams also run oral pre-cancer checks, haemoglobin testing, and nutrition counselling — turning a single mobile deployment into a comprehensive family wellness intervention.",
        ],
        image: "/images/clinical-library/nh-palette/cards/oral-care.webp",
        imageCaption: "Preventive dental and oral oncology screening alongside women’s health camps.",
        ctaLabel: "Sponsor a Screening Cohort",
        ctaHref: "/contact-us",
      },
    ],
  },
  {
    id: "little-hearts-paediatric-camp",
    programId: "pediatric-cardiac",
    featured: true,
    title: "Saving Little Hearts — Paediatric Screening Camp",
    category: "Paediatric Care",
    location: "Bengaluru & Shivamogga",
    leadUnit: "Narayana Institute of Cardiac Sciences",
    date: "2026-11-04",
    displayDate: "Nov 2026",
    impactNote: "310+ children evaluated",
    summary:
      "Paediatric cardiologists conducted free echocardiography screenings to identify congenital heart defects early and enrol families in zero-cost surgical care.",
    coverImage: "/images/csr/csr-pediatric-cardiac.jpg",
    relatedHref: "/csr/pediatric-cardiac",
    relatedLabel: "Read Saving Little Hearts",
    photos: [
      {
        src: "/images/csr/csr-pediatric-cardiac.jpg",
        caption: "Paediatric specialists examining young children during the district congenital heart screening drive.",
      },
      {
        src: "/images/news-media/pediatric-follow-up.webp",
        caption: "Post-operative recovery checkup for children supported through the Narayana Health charitable surgery corpus.",
      },
      {
        src: "/images/news-media/child-haematology.webp",
        caption: "Multidisciplinary paediatric care consultations supporting families from rural districts.",
      },
      {
        src: "/images/news-media/shivamogga-neonatal-team.webp",
        caption: "Neonatal and paediatric clinical teams celebrating healthy discharges with families.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/pediatric.webp",
        caption: "Parent counselling session explaining congenital heart murmurs and post-surgery recovery milestones.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/echo.webp",
        caption: "Portable paediatric echocardiography enabling immediate diagnosis without hospital travel.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/heart.webp",
        caption: "Paediatric surgical planning desk assessing complex septal and valve anomalies.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/maternity.webp",
        caption: "Early maternal counselling on newborn warning signs and timely congenital heart checks.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/community.webp",
        caption: "District coordinators helping rural families with sponsored hospital travel and admission.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/nutrition.webp",
        caption: "Post-operative paediatric nutrition counselling supporting healthy catch-up growth.",
      },
      {
        src: "/images/news-media/caregiver-conversation.webp",
        caption: "Care coordinators walking parents step-by-step through zero-cost surgical coverage.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/ecg.webp",
        caption: "Rapid rhythm screening for school-age children referred from district clinics.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "Saving Little Hearts",
        title: "Early congenital heart screening with guaranteed surgical follow-through",
        paragraphs: [
          "Over 200,000 children are born with congenital heart defects in India every year. Through district screening drives across Karnataka and neighbouring states, our paediatric cardiologists diagnose septal defects and complex anomalies early using portable echocardiography.",
          "Families requiring surgery are admitted directly into Narayana Health’s paediatric cardiac wing with full hospitalisation, ICU, and follow-up covered through our charitable corpus.",
        ],
        highlights: [
          "310+ children screened across Bengaluru Rural & Shivamogga",
          "15,000+ cumulative paediatric heart surgeries funded network-wide",
          "98.7% audited clinical survival rate matching global centres",
        ],
        image: "/images/csr/csr-pediatric-cardiac.jpg",
        imageCaption: "Paediatric cardiologist conducting a gentle bedside heart check with a parent present.",
        ctaLabel: "Explore Saving Little Hearts",
        ctaHref: "/csr/pediatric-cardiac",
      },
      {
        eyebrow: "Long-Term Follow-Up",
        title: "Supporting children from newborn ICU through healthy school years",
        paragraphs: [
          "Our care does not stop at discharge. Dedicated paediatric coordinators track growth milestones, nutrition, and scheduled follow-up echoes so every treated child thrives back at school.",
        ],
        image: "/images/news-media/shivamogga-neonatal-team.webp",
        imageCaption: "Clinical teams celebrating safe recovery and discharge with young families.",
        ctaLabel: "Co-Fund Paediatric Surgeries",
        ctaHref: "/contact-us",
      },
    ],
  },
  {
    id: "rural-school-vision-wellness",
    programId: "education-support",
    featured: true,
    title: "Rural School Vision, Health & UDAAN Scholarship Drive",
    category: "Education & Radio",
    location: "Anekal & Mysuru Taluks",
    leadUnit: "Narayana Hrudayalaya Foundation",
    date: "2026-08-19",
    displayDate: "Aug 2026",
    impactNote: "2,400+ students reached",
    summary:
      "Comprehensive school eye checks, free corrective spectacles, hygiene kits, and nursing scholarship orientation across partner government schools.",
    coverImage: "/images/csr/csr-education.jpg",
    relatedHref: "/csr/editorials/sambandh-edition-2",
    relatedLabel: "Read Sambandh Edition 2",
    photos: [
      {
        src: "/images/csr/csr-education.jpg",
        caption: "UDAAN healthcare scholarship fellows mentoring rural high-school students on allied health careers.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/school.webp",
        caption: "Classroom vision, nutrition, and preventive hygiene awareness session across rural partner schools.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/pediatric.webp",
        caption: "Paediatric nurses completing growth, vision, and cardiac murmur screening checklists.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/eyes.webp",
        caption: "Optometry check identifying uncorrected refractive error early so children can see the blackboard clearly.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/nutrition.webp",
        caption: "Interactive nutrition and anaemia-prevention session with adolescent students and teachers.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/oral-care.webp",
        caption: "Preventive dental checkup and brushing-hygiene workshop for primary school classrooms.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/ent.webp",
        caption: "Ear and throat screening identifying treatable hearing issues early in primary students.",
      },
      {
        src: "/images/news-media/hearing-care.webp",
        caption: "Audiology assessment helping students with mild hearing loss stay engaged in class.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/community.webp",
        caption: "Parent-teacher orientation sharing children’s annual preventive health reports.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/diagnostics.webp",
        caption: "Hands-on science and laboratory demonstration sparking allied-health interest.",
      },
      {
        src: "/images/csr/csr-health-camps.jpg",
        caption: "Paediatric doctors completing classroom physical and growth assessments.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/rehab.webp",
        caption: "Posture, ergonomics, and physical wellness drills for adolescent school cohorts.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "School Health",
        title: "Removing silent health barriers to classroom learning",
        paragraphs: [
          "Simple uncorrected vision issues, chronic ear infections, and nutritional anaemia are among the most overlooked causes of rural school dropouts. Our school wellness teams evaluate every student systematically and deliver prescription eyeglasses free within two weeks.",
        ],
        highlights: [
          "2,400+ students screened across 18 government and aided schools",
          "Free corrective spectacles dispensed to every student with refractive error",
          "Adolescent hygiene and balanced-nutrition sessions led by clinical educators",
        ],
        image: "/images/clinical-library/nh-palette/cards/school.webp",
        imageCaption: "Preventive wellness and learning checkups across rural partner classrooms.",
        ctaLabel: "Read Sambandh Edition 2",
        ctaHref: "/csr/editorials/sambandh-edition-2",
      },
      {
        eyebrow: "UDAAN Scholarships",
        title: "Opening nursing & allied health careers for rural youth",
        paragraphs: [
          "Alongside school checkups, our UDAAN scholarship mentors guide meritorious students from low-income families into accredited nursing, lab technology, and paramedic programmes with structured clinical placements across Narayana Health hospitals.",
        ],
        image: "/images/csr/csr-education.jpg",
        imageCaption: "UDAAN healthcare scholars sharing career pathways with rural students.",
        ctaLabel: "Support Education Fellowships",
        ctaHref: "/contact-us",
      },
    ],
  },
  {
    id: "namma-naadi-community-broadcast",
    programId: "neighborhood-broadcasting",
    featured: true,
    title: "Namma Naadi 90.4 FM — Live Doctor Call-In & Outreach",
    category: "Education & Radio",
    location: "Bengaluru Rural Studio",
    leadUnit: "Namma Naadi 90.4 FM Community Radio",
    date: "2026-10-08",
    displayDate: "Oct 2026",
    impactNote: "400K+ rural listeners",
    summary:
      "Behind the scenes at Narayana Health’s community radio station where physicians host live local-language Q&As on heart health, maternal safety, and seasonal care.",
    coverImage: "/images/csr/csr-community-radio.jpg",
    relatedHref: "/community-radioprogram",
    relatedLabel: "Explore Community Radio",
    photos: [
      {
        src: "/images/csr/csr-community-radio.jpg",
        caption: "Community radio hosts preparing the morning Kannada public health broadcast at Namma Naadi 90.4 FM.",
      },
      {
        src: "/images/news-media/radio-interview.webp",
        caption: "Specialist clinicians answering live caller questions on blood pressure, nutrition, and preventive screening.",
      },
      {
        src: "/images/csr/community_radio_hero.jpg",
        caption: "Field recording session capturing community stories and health camp updates across neighbouring villages.",
      },
      {
        src: "/images/news-media/podcast-microphone.webp",
        caption: "Studio setup recording multilingual preventive health episodes for Namma Naadi’s mobile app.",
      },
      {
        src: "/images/news-media/world-aids-day.webp",
        caption: "Special observance broadcast tackling medical myths and encouraging confidential testing.",
      },
      {
        src: "/images/csr/community_radio_hero_v2.jpg",
        caption: "Community volunteers coordinating village listening groups ahead of weekend screening camps.",
      },
      {
        src: "/images/csr/community_radio_hero_v3.jpg",
        caption: "Afternoon broadcast desk fielding rural calls on maternal wellness and vaccination.",
      },
      {
        src: "/images/csr/community_radio_hero_v4.jpg",
        caption: "Producers editing local-dialect preventive health stories with rural voices.",
      },
      {
        src: "/images/news-media/radio-interview-portrait.webp",
        caption: "Guest specialist preparing plain-language talking points for the live call-in hour.",
      },
      {
        src: "/images/news-media/phone-editorial.webp",
        caption: "Listeners streaming live episodes and archived shows on the Namma Naadi app.",
      },
      {
        src: "/images/news-media/health-misinformation.webp",
        caption: "Clinicians debunking viral health myths with verified medical evidence.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/radio.webp",
        caption: "Daily Kannada community health bulletin reaching 400K+ listeners across Bengaluru Rural.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "Namma Naadi 90.4 FM",
        title: "Trusted medical voices reaching 400,000+ rural listeners daily",
        paragraphs: [
          "Broadcasting 14 hours every day in Kannada and local dialects, Namma Naadi 90.4 FM breaks through medical misinformation by bringing Narayana Health doctors straight onto live listener call-in programmes.",
          "Families who hesitate to ask sensitive health questions in person can dial in anonymously and receive clear, compassionate clinical guidance.",
        ],
        highlights: [
          "14 hours of daily local-language health & community programming",
          "32,000+ live listener health queries answered on air by clinicians",
          "Companion streaming app extending reach to 50,000+ mobile listeners",
        ],
        image: "/images/news-media/radio-interview.webp",
        imageCaption: "Clinicians hosting interactive Q&A segments inside the Namma Naadi studio.",
        ctaLabel: "Explore Community Radio",
        ctaHref: "/community-radioprogram",
      },
      {
        eyebrow: "Radio-to-Camp Impact",
        title: "Connecting on-air awareness directly to village health camps",
        paragraphs: [
          "Every major rural screening drive is preceded by local-language radio announcements explaining who should attend, what free tests are included, and how to prepare — consistently lifting attendance and follow-up completion.",
        ],
        image: "/images/csr/csr-community-radio.jpg",
        imageCaption: "Radio producers coordinating live village health camp schedules.",
        ctaLabel: "Sponsor a Health Series",
        ctaHref: "/contact-us",
      },
    ],
  },
  {
    id: "udaan-nursing-fellowships",
    programId: "education-support",
    title: "UDAAN Nursing & Allied Health Scholarship Cohort",
    category: "Education & Radio",
    location: "Bengaluru & Mysuru",
    leadUnit: "Narayana Hrudayalaya Foundation",
    date: "2026-09-10",
    displayDate: "Sep 2026",
    impactNote: "450+ scholars graduated",
    summary:
      "Full tuition, hostel stipends, and hospital clinical internships empowering rural youth to qualify as registered nurses and dialysis technologists.",
    coverImage: "/images/clinical-library/nh-palette/cards/rehab.webp",
    relatedHref: "/csr/education-support",
    relatedLabel: "Explore Education Support",
    photos: [
      {
        src: "/images/clinical-library/nh-palette/cards/rehab.webp",
        caption: "UDAAN allied-health fellows practising bedside rehabilitation skills with senior hospital mentors.",
      },
      {
        src: "/images/csr/csr-education.jpg",
        caption: "Annual orientation welcoming newly selected nursing scholarship recipients from rural taluks.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/diagnostics.webp",
        caption: "Medical laboratory technology trainees completing supervised diagnostic rotations.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/dialysis.webp",
        caption: "Dialysis technician scholars observing clinical safety checks during ICU training.",
      },
      {
        src: "/images/news-media/caregiver-conversation.webp",
        caption: "Communication and patient-empathy workshop led by senior nursing educators.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/school.webp",
        caption: "Peer mentorship session helping first-generation college students prepare for clinical exams.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/blood-sample.webp",
        caption: "Phlebotomy and clinical pathology skills practice inside accredited teaching labs.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/ecg.webp",
        caption: "Cardiac technician scholars training on bedside 12-lead ECG acquisition.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/procedures.webp",
        caption: "Sterile technique and operating-room preparedness module for nursing fellows.",
      },
      {
        src: "/images/csr/csr-health-camps.jpg",
        caption: "UDAAN scholars volunteering alongside physicians at rural community camps.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/community.webp",
        caption: "Graduating nursing fellows leading patient-counselling rounds in regional languages.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/report.webp",
        caption: "Electronic health record and patient-safety charting training at Narayana Health.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "UDAAN Fellowships",
        title: "Sponsoring rural youth into lifelong clinical careers",
        paragraphs: [
          "The UDAAN scholarship covers college tuition, hostel accommodation, uniforms, and mentored hospital rotations so meritorious students from low-income rural households can enter formal nursing and paramedic careers.",
        ],
        highlights: [
          "450+ nursing and allied health scholars graduated across Karnataka",
          "98.5% placement rate across Narayana Health and partner hospitals",
          "Dedicated mentorship from senior nursing superintendents",
        ],
        image: "/images/csr/csr-education.jpg",
        imageCaption: "UDAAN scholarship fellows during hospital orientation.",
        ctaLabel: "Partner with CSR Desk",
        ctaHref: "/contact-us",
      },
      {
        eyebrow: "Clinical Rotations",
        title: "Hands-on training inside quaternary care wards",
        paragraphs: [
          "Every scholar completes structured rotations across cardiology, dialysis, diagnostics, and maternal wards before graduation, ensuring day-one clinical readiness and financial independence for their families.",
        ],
        image: "/images/clinical-library/nh-palette/cards/diagnostics.webp",
        imageCaption: "Allied health trainees completing supervised clinical rotations.",
        ctaLabel: "Explore Education Support",
        ctaHref: "/csr/education-support",
      },
    ],
  },
  {
    id: "government-school-adoption",
    programId: "education-support",
    title: "Adopted Government Schools — Smart Classrooms & Nutrition",
    category: "Education & Radio",
    location: "Anekal & Bengaluru Rural",
    leadUnit: "Narayana Health CSR Infrastructure Desk",
    date: "2026-07-22",
    displayDate: "Jul 2026",
    impactNote: "42 government schools",
    summary:
      "Upgrading rural government schools with safe drinking water, clean sanitation blocks, digital classrooms, and structured adolescent nutrition workshops.",
    coverImage: "/images/clinical-library/nh-palette/cards/school.webp",
    relatedHref: "/csr/education-support",
    relatedLabel: "Explore Education Support",
    photos: [
      {
        src: "/images/clinical-library/nh-palette/cards/school.webp",
        caption: "Students engaged in interactive digital learning sessions across adopted rural classrooms.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/nutrition.webp",
        caption: "Balanced meal and anaemia-prevention session conducted with teachers and parents.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/eyes.webp",
        caption: "Annual vision checks ensuring children receive corrective glasses before exams.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/oral-care.webp",
        caption: "Preventive dental and hygiene kit distribution for primary classrooms.",
      },
      {
        src: "/images/csr/csr-education.jpg",
        caption: "STEM and healthcare literacy seminar introducing careers in medicine and nursing.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/pediatric.webp",
        caption: "Paediatric wellness checkups tracking healthy child growth across the school year.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/ent.webp",
        caption: "School ENT screening detecting treatable ear and sinus infections early.",
      },
      {
        src: "/images/news-media/probiotic-foods.webp",
        caption: "Midday meal nutrition workshop promoting gut health and balanced rural diets.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/community.webp",
        caption: "Village school committee meeting reviewing clean-water and sanitation upgrades.",
      },
      {
        src: "/images/csr/csr-health-camps.jpg",
        caption: "Annual medical camp delivering free checkups right on the government school campus.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/mask.webp",
        caption: "Seasonal respiratory hygiene and hand-washing awareness drive for students.",
      },
      {
        src: "/images/news-media/hearing-care.webp",
        caption: "Hearing checks ensuring every student can follow classroom instruction clearly.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "School Infrastructure",
        title: "Creating safe, healthy learning spaces in 42 adopted schools",
        paragraphs: [
          "Working alongside district education departments, our CSR teams upgrade water filtration units, girls’ sanitation facilities, and digital smart-boards so children attend school consistently and safely.",
        ],
        highlights: [
          "42 rural government schools supported across Bengaluru Rural",
          "16,000+ students reached through infrastructure and wellness drives",
          "Annual health cards maintained for every enrolled child",
        ],
        image: "/images/clinical-library/nh-palette/cards/school.webp",
        imageCaption: "Digital learning classroom in an adopted government school.",
        ctaLabel: "Partner with CSR Desk",
        ctaHref: "/contact-us",
      },
      {
        eyebrow: "Nutrition & Hygiene",
        title: "Pairing classroom upgrades with preventive child health",
        paragraphs: [
          "Regular nutrition counselling, deworming awareness, and eye-and-dental screening camps help keep preventable childhood illness from disrupting rural education.",
        ],
        image: "/images/clinical-library/nh-palette/cards/nutrition.webp",
        imageCaption: "Preventive nutrition education for school students and teachers.",
        ctaLabel: "Explore Education Support",
        ctaHref: "/csr/education-support",
      },
    ],
  },
  {
    id: "maternal-nutrition-radio-series",
    programId: "neighborhood-broadcasting",
    title: "Maternal & Child Nutrition Kannada Broadcast Series",
    category: "Education & Radio",
    location: "Anekal Taluk, Bengaluru Rural",
    leadUnit: "Namma Naadi 90.4 FM",
    date: "2026-09-14",
    displayDate: "Sep 2026",
    impactNote: "8,500+ episodes aired",
    summary:
      "Weekly obstetrician and nutritionist broadcasts guiding expectant mothers on antenatal visits, iron-rich local diets, and safe newborn care.",
    coverImage: "/images/news-media/radio-interview.webp",
    relatedHref: "/community-radioprogram",
    relatedLabel: "Listen on Community Radio",
    photos: [
      {
        src: "/images/news-media/radio-interview.webp",
        caption: "Narayana Health specialists answering maternal health questions live on 90.4 FM.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/maternity.webp",
        caption: "Expectant mothers attending antenatal awareness sessions linked to the weekly radio show.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/nutrition.webp",
        caption: "Practical recipes for iron- and protein-rich home meals featured on air.",
      },
      {
        src: "/images/news-media/podcast-microphone.webp",
        caption: "Recording clear Kannada audio guides available anytime on the Namma Naadi app.",
      },
      {
        src: "/images/csr/community_radio_hero_v3.jpg",
        caption: "Community radio presenters preparing caller questions ahead of the afternoon broadcast.",
      },
      {
        src: "/images/news-media/probiotic-foods.webp",
        caption: "Nutritionists highlighting traditional fermented and whole-grain foods for family wellness.",
      },
      {
        src: "/images/csr/csr-community-radio.jpg",
        caption: "Morning antenatal Q&A slot hosted from the Bengaluru Rural community studio.",
      },
      {
        src: "/images/csr/community_radio_hero_v2.jpg",
        caption: "Local ASHA health workers tuning in with expectant mothers during village sessions.",
      },
      {
        src: "/images/news-media/ferments-editorial.webp",
        caption: "Simple traditional Indian recipes shared on air to combat iron-deficiency anaemia.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/pediatric.webp",
        caption: "Newborn care and early immunisation reminders broadcast weekly in Kannada.",
      },
      {
        src: "/images/news-media/radio-interview-portrait.webp",
        caption: "Obstetrician answering anonymous caller questions on safe hospital deliveries.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/radio.webp",
        caption: "Dedicated studio schedule connecting rural families to verified maternal specialists.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "Antenatal Outreach",
        title: "Practical maternal guidance in every rural kitchen",
        paragraphs: [
          "Obstetricians, paediatricians, and dietitians host approachable Kannada call-in episodes covering trimester warning signs, safe delivery planning, and affordable local nutrition for mothers and infants.",
        ],
        highlights: [
          "Weekly live call-in slots dedicated to maternal and child care",
          "Local-dialect episodes archived as on-demand mobile podcasts",
          "Direct referral links to free antenatal camps across Anekal",
        ],
        image: "/images/clinical-library/nh-palette/cards/maternity.webp",
        imageCaption: "Maternal wellness counselling paired with Namma Naadi broadcasts.",
        ctaLabel: "Listen on Community Radio",
        ctaHref: "/community-radioprogram",
      },
      {
        eyebrow: "On-Demand Audio",
        title: "Extending trusted medical advice beyond FM range",
        paragraphs: [
          "Every broadcast is published on the Namma Naadi streaming app so community health workers and families can replay key guidance during village self-help group meetings.",
        ],
        image: "/images/news-media/podcast-microphone.webp",
        imageCaption: "Studio recording for the Namma Naadi podcast library.",
        ctaLabel: "Partner with CSR Desk",
        ctaHref: "/contact-us",
      },
    ],
  },
  {
    id: "village-listening-clubs",
    programId: "neighborhood-broadcasting",
    title: "Anekal Village Listening Groups & Radio-to-Camp Drives",
    category: "Education & Radio",
    location: "Anekal & Jigani Panchayats",
    leadUnit: "Namma Naadi 90.4 FM Outreach Team",
    date: "2026-08-05",
    displayDate: "Aug 2026",
    impactNote: "32,000+ callers answered",
    summary:
      "Community volunteers organising village listening circles that turn on-air health alerts and agrarian bulletins into real screening-camp attendance.",
    coverImage: "/images/csr/community_radio_hero.jpg",
    relatedHref: "/community-radioprogram",
    relatedLabel: "Listen on Community Radio",
    photos: [
      {
        src: "/images/csr/community_radio_hero.jpg",
        caption: "Field reporters gathering community health feedback across villages around Anekal.",
      },
      {
        src: "/images/csr/community_radio_hero_v4.jpg",
        caption: "Broadcast producers coordinating weekend health camp announcements with panchayat leaders.",
      },
      {
        src: "/images/csr/csr-community-radio.jpg",
        caption: "On-air schedule connecting seasonal fever and dengue advisories with mobile clinics.",
      },
      {
        src: "/images/news-media/phone-editorial.webp",
        caption: "Residents tuning into live episodes via the Namma Naadi mobile app.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/community.webp",
        caption: "Listening-group members attending a Saturday preventive screening camp together.",
      },
      {
        src: "/images/news-media/health-misinformation.webp",
        caption: "Doctor-led myth-busting sessions addressing viral health misinformation.",
      },
      {
        src: "/images/csr/community_radio_hero_v2.jpg",
        caption: "Village listening circle sharing local feedback ahead of the monthly camp schedule.",
      },
      {
        src: "/images/csr/community_radio_hero_v3.jpg",
        caption: "Live weather and agrarian advisories paired with seasonal dengue prevention alerts.",
      },
      {
        src: "/images/news-media/radio-interview.webp",
        caption: "Clinicians responding on air to recorded questions gathered from Anekal villages.",
      },
      {
        src: "/images/news-media/podcast-microphone.webp",
        caption: "Recording village testimonials highlighting early detection after radio alerts.",
      },
      {
        src: "/images/csr/csr-health-camps.jpg",
        caption: "High community attendance at a weekend screening drive announced on 90.4 FM.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/radio.webp",
        caption: "Continuous 14-hour daily broadcast strengthening rural health literacy.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "Grassroots Dialogue",
        title: "Two-way community radio shaped by local village voices",
        paragraphs: [
          "Field coordinators visit neighbouring panchayats every week to record local health concerns, gather listener questions, and notify families ahead of free diagnostic and vaccination drives.",
        ],
        highlights: [
          "32,000+ live listener questions answered directly by clinicians",
          "Daily weather, agrarian, and public-welfare updates alongside health shows",
          "Higher camp turnout in villages with active listening circles",
        ],
        image: "/images/csr/community_radio_hero.jpg",
        imageCaption: "Field outreach connecting Namma Naadi listeners with local clinicians.",
        ctaLabel: "Listen on Community Radio",
        ctaHref: "/community-radioprogram",
      },
      {
        eyebrow: "Public Health Resilience",
        title: "Rapid verified alerts during seasonal outbreaks",
        paragraphs: [
          "During monsoon vector-borne outbreaks and heatwaves, Namma Naadi serves as a trusted local broadcast lifeline sharing clear hydration, symptom-triage, and emergency clinic guidance.",
        ],
        image: "/images/csr/community_radio_hero_v4.jpg",
        imageCaption: "Community radio team preparing public health advisories.",
        ctaLabel: "Partner with CSR Desk",
        ctaHref: "/contact-us",
      },
    ],
  },
  {
    id: "free-congenital-heart-surgeries",
    programId: "pediatric-cardiac",
    title: "Zero-Cost Congenital Heart Surgery & ICU Care Corpus",
    category: "Paediatric Care",
    location: "Narayana Health City, Bengaluru",
    leadUnit: "Narayana Institute of Cardiac Sciences",
    date: "2026-10-18",
    displayDate: "Oct 2026",
    impactNote: "15,000+ surgeries funded",
    summary:
      "Full underwriting of complex paediatric cardiac surgeries, neonatal ICU care, valve implants, and post-operative follow-up for economically disadvantaged families.",
    coverImage: "/images/news-media/pediatric-follow-up.webp",
    relatedHref: "/csr/pediatric-cardiac",
    relatedLabel: "Explore Saving Little Hearts",
    photos: [
      {
        src: "/images/news-media/pediatric-follow-up.webp",
        caption: "Post-operative follow-up checkup celebrating healthy recovery after congenital heart repair.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/heart.webp",
        caption: "High-precision cardiac surgical planning for complex congenital heart anomalies.",
      },
      {
        src: "/images/news-media/shivamogga-neonatal-team.webp",
        caption: "Neonatal and paediatric ICU clinicians supporting newborns through critical recovery.",
      },
      {
        src: "/images/csr/csr-pediatric-cardiac.jpg",
        caption: "Paediatric cardiologists counselling parents before and after surgery.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/echo.webp",
        caption: "Follow-up echocardiography confirming strong post-surgical heart function.",
      },
      {
        src: "/images/news-media/child-haematology.webp",
        caption: "Multidisciplinary paediatric care ensuring holistic long-term child wellness.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/pediatric.webp",
        caption: "Pre-operative clinical assessment reassuring young patients and parents.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/surgery.webp",
        caption: "Dedicated paediatric cardiac operating theatres performing high-volume congenital repairs.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/ecg.webp",
        caption: "Post-operative rhythm monitoring prior to safe family discharge.",
      },
      {
        src: "/images/news-media/caregiver-conversation.webp",
        caption: "Discharge counselling on medications, activity milestones, and free follow-ups.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/nutrition.webp",
        caption: "Tailored infant nutrition guidance supporting steady post-surgery weight gain.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/community.webp",
        caption: "Foundation coordinators arranging zero-cost lodging and travel for rural families.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "Charitable Surgical Corpus",
        title: "Ensuring no child is denied life-saving heart surgery for lack of funds",
        paragraphs: [
          "Children diagnosed with Tetralogy of Fallot, VSD, or complex neonatal anomalies receive end-to-end surgical care, ICU support, consumables, and follow-up consultations completely free of charge through our charitable corpus.",
        ],
        highlights: [
          "15,000+ paediatric cardiac surgeries funded across Narayana Health",
          "98.7% audited clinical survival rate matching global benchmarks",
          "Zero-cost hospitalisation, diagnostics, and discharge medications",
        ],
        image: "/images/news-media/pediatric-follow-up.webp",
        imageCaption: "Healthy recovery checkup supported by the Saving Little Hearts corpus.",
        ctaLabel: "Co-Fund Paediatric Surgeries",
        ctaHref: "/contact-us",
      },
      {
        eyebrow: "Global Philanthropy",
        title: "Transparent case-level reporting for institutional donors",
        paragraphs: [
          "Corporate CSR funds and international foundations co-sponsoring paediatric heart cohorts receive anonymised clinical outcome summaries and Schedule VII utilisation audits.",
        ],
        image: "/images/news-media/shivamogga-neonatal-team.webp",
        imageCaption: "Paediatric clinical teams celebrating safe discharges with families.",
        ctaLabel: "Explore Saving Little Hearts",
        ctaHref: "/csr/pediatric-cardiac",
      },
    ],
  },
  {
    id: "railway-emergency-triage-centres",
    programId: "pediatric-cardiac",
    title: "24×7 Railway Station Emergency Medical & CPR Centres",
    category: "Community Drives",
    location: "Major Urban Rail Hubs",
    leadUnit: "Narayana Health Emergency Medicine CSR",
    date: "2026-09-02",
    displayDate: "Sep 2026",
    impactNote: "180,000+ commuters assisted",
    summary:
      "Round-the-clock emergency triage clinics at high-footfall railway terminals delivering immediate CPR, trauma stabilisation, and ambulance coordination.",
    coverImage: "/images/clinical-library/nh-palette/cards/procedures.webp",
    relatedHref: "/csr/pediatric-cardiac",
    relatedLabel: "Explore Charitable Interventions",
    photos: [
      {
        src: "/images/clinical-library/nh-palette/cards/procedures.webp",
        caption: "Emergency triage station equipped with defibrillators, oxygen, and rapid trauma kits.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/ecg.webp",
        caption: "Immediate 12-lead ECG triage for rail commuters presenting with acute chest discomfort.",
      },
      {
        src: "/images/csr/csr-health-camps.jpg",
        caption: "On-duty medical officers stabilising passengers and coordinating ambulance transfers.",
      },
      {
        src: "/images/news-media/cardiology-discussion.webp",
        caption: "Emergency physicians conducting bystander CPR and golden-hour response drills.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/chest.webp",
        caption: "Rapid respiratory and cardiac stabilisation prior to tertiary hospital handover.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/diagnostics.webp",
        caption: "Point-of-care vitals monitoring available free of charge to daily travellers.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/heart.webp",
        caption: "Rapid cardiac symptom assessment during the critical golden hour.",
      },
      {
        src: "/images/news-media/pressure-editorial.webp",
        caption: "Immediate blood-pressure and oxygen saturation checks for fatigued passengers.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/community.webp",
        caption: "Emergency care coordinators guiding commuters and railway staff during medical incidents.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/rehab.webp",
        caption: "First-aid dressing and musculoskeletal injury stabilisation on platform concourses.",
      },
      {
        src: "/images/news-media/raipur-walkathon-students.webp",
        caption: "Bystander CPR and emergency-response demonstration with station volunteers.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/mask.webp",
        caption: "Respiratory distress triage and nebulisation support available 24×7.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "Golden-Hour Care",
        title: "Immediate emergency triage where millions travel every day",
        paragraphs: [
          "Operating 24×7 inside high-traffic railway terminals, our emergency booths provide instant first aid, cardiac resuscitation, oxygen support, and rapid hospital transfers at no cost to distressed commuters.",
        ],
        highlights: [
          "180,000+ rail commuters assisted with emergency triage and stabilisation",
          "24×7 staffing with trained emergency physicians and paramedics",
          "Automated external defibrillators and rapid ambulance coordination",
        ],
        image: "/images/clinical-library/nh-palette/cards/procedures.webp",
        imageCaption: "Emergency stabilisation equipment at Narayana Health rail triage centres.",
        ctaLabel: "Partner with CSR Desk",
        ctaHref: "/contact-us",
      },
      {
        eyebrow: "Community CPR Readiness",
        title: "Training railway staff and commuters in life-saving first response",
        paragraphs: [
          "Alongside daily emergency operations, our clinicians run periodic hands-only CPR workshops for railway personnel, porters, and security teams so critical seconds are never lost.",
        ],
        image: "/images/news-media/cardiology-discussion.webp",
        imageCaption: "Clinicians leading emergency readiness and CPR training sessions.",
        ctaLabel: "Explore Saving Little Hearts",
        ctaHref: "/csr/pediatric-cardiac",
      },
    ],
  },
];

export function getCsrActivityBySlug(slug: string): CsrActivityAlbum | null {
  return CSR_ACTIVITY_ALBUMS.find((album) => album.id === slug) ?? null;
}

export function getCsrActivitiesByProgram(programId: CsrProgramCategoryId): CsrActivityAlbum[] {
  return CSR_ACTIVITY_ALBUMS.filter((album) => album.programId === programId);
}

export function getFeaturedCsrActivities(): CsrActivityAlbum[] {
  const featured = CSR_ACTIVITY_ALBUMS.filter((album) => album.featured);
  return featured.length > 0 ? featured : CSR_ACTIVITY_ALBUMS.slice(0, 6);
}

export function getCsrProgramById(id: string): CsrProgramItem | null {
  return CSR_PROGRAMS_DATA.find((p) => p.id === id) ?? null;
}

export function getCsrProgramBySlug(slug: string): CsrProgramItem {
  const found = CSR_PROGRAMS_DATA.find((p) => p.id === slug);
  return found || CSR_PROGRAMS_DATA[0];
}

