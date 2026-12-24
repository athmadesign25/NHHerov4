import type { MediaCoverageLink } from "./media";
import type { SopBucketSlug } from "./sopBuckets";

export interface NewsEventPhoto {
  src: string;
  caption: string;
}

export interface NewsEventStoryBlock {
  eyebrow: string;
  title: string;
  summary: string;
  highlights?: string[];
  image: string;
  imageAlt: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export interface NewsEventAlbum {
  slug: string;
  title: string;
  kind: "Photo" | "Community event";
  sopBucket: SopBucketSlug;
  facilityId?: number;
  source: string;
  location: string;
  date: string;
  displayDate: string;
  summary: string;
  coverImage: string;
  photos: NewsEventPhoto[];
  storyBlocks: NewsEventStoryBlock[];
  coverageLinks?: MediaCoverageLink[];
}

export const NEWS_EVENT_ALBUMS: NewsEventAlbum[] = [
  {
    slug: "raipur-heart-health-walkathon",
    title: "Student volunteers join Raipur’s heart-health walkathon",
    kind: "Photo",
    sopBucket: "clinical-excellence",
    facilityId: 23,
    source: "MMI Narayana Multispeciality Hospital · NSS IIIT Naya Raipur",
    location: "Raipur, Chhattisgarh",
    date: "2026-09-27",
    displayDate: "27 Sep 2026",
    summary:
      "Over 1,200 residents, clinicians, and NSS student volunteers walked together in Raipur for World Heart Day, paired with free ECG, blood pressure, and CPR training booths.",
    coverImage: "/images/news-media/raipur-walkathon-volunteers.webp",
    photos: [
      {
        src: "/images/news-media/raipur-walkathon-volunteers.webp",
        caption: "Hospital teams and NSS IIIT Naya Raipur student volunteers gather beneath the World Heart Day walkathon arch.",
      },
      {
        src: "/images/news-media/raipur-walkathon-participants.webp",
        caption: "Families, senior citizens, and runners assemble along the 5 km heart-health awareness course in Raipur.",
      },
      {
        src: "/images/news-media/raipur-walkathon-students.webp",
        caption: "Youth coordinators distributing plain-language blood-pressure and emergency CPR cards along the route.",
      },
      {
        src: "/images/news-media/raipur-walkathon.webp",
        caption: "Finish-line health booth offering complimentary vitals, blood sugar, and preventive heart consultations.",
      },
      {
        src: "/images/news-media/cardiology-discussion.webp",
        caption: "MMI Narayana cardiologists counselling walkathon participants on lipid screening and daily aerobic exercise.",
      },
      {
        src: "/images/csr/csr-health-camps.jpg",
        caption: "Senior citizens registering at the community triage desk for subsidised cardiac evaluations.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/ecg.webp",
        caption: "Rapid 12-lead ECG station screening participants flagged with elevated blood pressure.",
      },
      {
        src: "/images/news-media/pressure-editorial.webp",
        caption: "Nurses demonstrating accurate home blood-pressure measurement techniques to residents.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/heart.webp",
        caption: "Interactive awareness desk explaining golden-hour warning signs of acute chest discomfort.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/nutrition.webp",
        caption: "Clinical dietitians sharing practical heart-friendly Indian meal swaps with families.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/rehab.webp",
        caption: "Guided post-walk stretching and recovery session led by cardiac physiotherapists.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/community.webp",
        caption: "Hospital volunteers scheduling follow-up appointments for residents needing specialist evaluation.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "World Heart Day · Raipur",
        title: "1,200+ citizens walking together for preventive cardiac health",
        summary:
          "Hosted by MMI Narayana Multispeciality Hospital alongside NSS IIIT Naya Raipur volunteers, the morning combined a 5 km community walk with free preventive cardiac risk assessments and live hands-only CPR demonstrations.",
        highlights: [
          "1,200+ participants spanning students, families, and senior citizens",
          "Free on-site blood pressure, glucose, and 12-lead ECG screening",
          "Live emergency CPR training stations led by hospital clinicians",
        ],
        image: "/images/news-media/raipur-walkathon-participants.webp",
        imageAlt: "Walkathon participants assembling along the 5 km course in Raipur",
        ctaLabel: "Explore Raipur Hospital",
        ctaHref: "/hospitals-clinics/raipur/mmi-narayana-multispeciality-hospital-lalpur",
      },
      {
        eyebrow: "Early Detection",
        title: "Connecting awareness drives directly to specialist follow-up",
        summary:
          "Participants identified with elevated blood pressure or irregular rhythms received documented referral cards for priority echocardiography and cardiologist consultations at MMI Narayana Multispeciality Hospital.",
        image: "/images/news-media/cardiology-discussion.webp",
        imageAlt: "Cardiologists advising walkathon participants on heart screening",
        ctaLabel: "Read Related News",
        ctaHref: "/news-media/category/clinical-excellence",
      },
    ],
    coverageLinks: [
      {
        publication: "NSS IIIT Naya Raipur",
        title: "World Heart Day Walkathon & Community Screening Report",
        href: "https://nss-nine.vercel.app/event-walkathon.html",
      },
    ],
  },
  {
    slug: "national-order-of-merit-ceremony",
    title: "France honours Dr Devi Shetty with its National Order of Merit — Ceremony Photos",
    kind: "Photo",
    sopBucket: "industry-participation",
    source: "Narayana Health · Bengaluru Ceremony",
    location: "Bengaluru, Karnataka",
    date: "2026-11-06",
    displayDate: "6 Nov 2026",
    summary:
      "Photographs from the formal conferral of France’s Chevalier de l’Ordre National du Mérite on Dr Devi Prasad Shetty in recognition of his lifelong contribution to accessible cardiac care.",
    coverImage: "/images/news-media/order-of-merit-ceremony.webp",
    photos: [
      {
        src: "/images/news-media/order-of-merit-ceremony.webp",
        caption: "Dr Devi Prasad Shetty receives the National Order of Merit insignia from French diplomatic leadership in Bengaluru.",
      },
      {
        src: "/images/news-media/dr-devi-shetty-honour.webp",
        caption: "Portrait following the conferral recognising decades of humanitarian cardiac surgery and Indo-French clinical ties.",
      },
      {
        src: "/images/news-media/cardiology-discussion.webp",
        caption: "Senior Narayana Health cardiac specialists sharing insights on high-volume surgical innovation.",
      },
      {
        src: "/images/hospitals/cardiac-sciences-campus.webp",
        caption: "Narayana Institute of Cardiac Sciences at Narayana Health City, Bengaluru — where the mission began in 2000.",
      },
      {
        src: "/images/news-media/pediatric-follow-up.webp",
        caption: "Paediatric cardiac care milestones highlighted during the citation for accessible surgery at scale.",
      },
      {
        src: "/images/csr/csr-pediatric-cardiac.jpg",
        caption: "Charitable paediatric heart screening programme serving families from across India and partner nations.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/heart.webp",
        caption: "Quaternary cardiac surgical suites delivering internationally benchmarked outcomes.",
      },
      {
        src: "/images/news-media/shivamogga-neonatal-team.webp",
        caption: "Clinical teams across Karnataka celebrating shared standards of accessible critical care.",
      },
      {
        src: "/images/news-media/podcast-microphone.webp",
        caption: "Post-ceremony media interactions discussing global healthcare affordability and clinical AI.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/robotics.webp",
        caption: "Next-generation surgical and digital healthcare workflows featured in the honour citation.",
      },
      {
        src: "/images/csr/csr-health-camps.jpg",
        caption: "Grassroots community outreach programmes extending specialist diagnostics into rural districts.",
      },
      {
        src: "/images/news-media/caregiver-conversation.webp",
        caption: "Patient-first conversations anchoring Narayana Health’s clinical philosophy over 25 years.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "International Recognition",
        title: "Honouring 25 years of accessible quaternary cardiac care",
        summary:
          "Conferred on behalf of the French Republic, the Chevalier de l’Ordre National du Mérite recognised Dr Devi Prasad Shetty’s pioneering work in lowering financial barriers to complex heart surgery and fostering Indo-French medical collaboration.",
        highlights: [
          "Awarded Chevalier de l’Ordre National du Mérite in Bengaluru",
          "Recognised for high-volume, affordable cardiac surgery and micro-insurance innovation",
          "Celebrated enduring academic exchanges between Indian and French clinicians",
        ],
        image: "/images/news-media/order-of-merit-ceremony.webp",
        imageAlt: "Conferral of France’s National Order of Merit on Dr Devi Prasad Shetty",
        ctaLabel: "Read Full Press Release",
        ctaHref: "/news-media/dr-devi-shetty-conferred-frances-national-order-of-merit",
      },
      {
        eyebrow: "Leadership Profile",
        title: "From Bengaluru to a global model for healthcare equity",
        summary:
          "Since founding Narayana Institute of Cardiac Sciences in 2000, Dr Shetty has championed scalable hospital systems, digital health records, and paediatric surgery access for millions of families.",
        image: "/images/hospitals/cardiac-sciences-campus.webp",
        imageAlt: "Narayana Institute of Cardiac Sciences campus in Bengaluru",
        ctaLabel: "View Chairman Profile",
        ctaHref: "/leadership/dr-devi-prasad-shetty",
      },
    ],
  },
  {
    slug: "nurse-led-smart-hospital-launch",
    title: "Inside India’s First Nurse-Led Smart Hospital Launch in Bengaluru",
    kind: "Photo",
    sopBucket: "technology",
    facilityId: 38,
    source: "Narayana Health City, Bengaluru",
    location: "Bommasandra, Bengaluru",
    date: "2026-11-12",
    displayDate: "12 Nov 2026",
    summary:
      "A visual look inside Narayana Health’s connected smart-ward deployment uniting wireless bedside telemetry, Athma EMR mobile workflows, and early-warning clinical AI.",
    coverImage: "/images/clinical-library/nh-palette/cards/robotics.webp",
    photos: [
      {
        src: "/images/clinical-library/nh-palette/cards/robotics.webp",
        caption: "Connected clinical automation and robotic precision anchored inside Narayana Health City.",
      },
      {
        src: "/images/hospitals/cardiac-sciences-campus.webp",
        caption: "Narayana Health City flagship campus hosting India’s first nurse-led smart hospital deployment.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/diagnostics.webp",
        caption: "Real-time lab and bedside telemetry feeding continuous patient safety dashboards.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/ecg.webp",
        caption: "Wireless continuous vitals and cardiac rhythm monitoring reducing manual charting overhead.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/scan.webp",
        caption: "High-speed radiology integration routing urgent diagnostic findings straight to ward teams.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/procedures.webp",
        caption: "Integrated surgical and recovery workflows designed around rapid nursing handoffs.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/mri.webp",
        caption: "Digital imaging suites linked directly with Athma electronic medical records.",
      },
      {
        src: "/images/news-media/phone-editorial.webp",
        caption: "Mobile nurse-station alerts notifying care teams minutes before vital trends deteriorate.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/rehab.webp",
        caption: "Smart recovery tracking helping physiotherapists and nurses coordinate timely mobilisation.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/report.webp",
        caption: "Structured digital handover summaries keeping families informed at every care milestone.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/remote.webp",
        caption: "Post-discharge tele-monitoring linking home recovery directly with hospital command nurses.",
      },
      {
        src: "/images/news-media/caregiver-conversation.webp",
        caption: "Less paperwork frees ward nurses to spend more unhurried time with patients and families.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "Clinical Technology",
        title: "Empowering ward nurses with continuous telemetry & AI alerts",
        summary:
          "Built on Narayana Health’s proprietary Athma EMR platform, the smart hospital replaces fragmented bedside paper charts with wireless vitals patches and predictive early-warning scores that alert nurses before complications escalate.",
        highlights: [
          "Continuous wireless vitals streaming straight to nursing stations",
          "Predictive early-warning alerts powered by clinical AI",
          "Faster bedside handoffs and transparent updates for families",
        ],
        image: "/images/clinical-library/nh-palette/cards/diagnostics.webp",
        imageAlt: "Connected clinical diagnostics and telemetry workflow",
        ctaLabel: "Read Launch Announcement",
        ctaHref: "/news-media/narayana-health-first-nurse-led-smart-hospital-bengaluru",
      },
      {
        eyebrow: "Connected Care",
        title: "Seamless continuity from ICU to home recovery",
        summary:
          "Digital discharge summaries and remote check-in protocols extend the smart-ward safety net after patients return home, helping clinicians catch post-operative concerns early.",
        image: "/images/clinical-library/nh-palette/cards/remote.webp",
        imageAlt: "Remote post-discharge patient monitoring and clinician consultation",
        ctaLabel: "Explore Technology News",
        ctaHref: "/news-media/category/technology",
      },
    ],
  },
  {
    slug: "shivamogga-neonatal-milestone",
    title: "Preterm Twins Homecoming & Neonatal Care Celebration, Shivamogga",
    kind: "Photo",
    sopBucket: "clinical-excellence",
    facilityId: 402,
    source: "Sahyadri Narayana Multispeciality Hospital, Shivamogga",
    location: "Shivamogga, Karnataka",
    date: "2026-12-02",
    displayDate: "2 Dec 2026",
    summary:
      "Highlights from the neonatal intensive care milestone in Shivamogga celebrating the safe discharge of preterm twins after weeks of round-the-clock Level III NICU care.",
    coverImage: "/images/news-media/shivamogga-neonatal-team.webp",
    photos: [
      {
        src: "/images/news-media/shivamogga-neonatal-team.webp",
        caption: "Neonatologists, paediatric nurses, and proud parents celebrating the twins’ homecoming in Shivamogga.",
      },
      {
        src: "/images/news-media/pediatric-follow-up.webp",
        caption: "Post-discharge paediatric review tracking healthy weight gain and early milestones.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/maternity.webp",
        caption: "High-risk obstetric and maternal support working hand-in-hand with the NICU team.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/pediatric.webp",
        caption: "Gentle bedside neonatal examination with parents actively involved in kangaroo mother care.",
      },
      {
        src: "/images/news-media/child-haematology.webp",
        caption: "Multidisciplinary paediatric specialists coordinating nutritional and developmental follow-up.",
      },
      {
        src: "/images/csr/csr-pediatric-cardiac.jpg",
        caption: "Routine newborn cardiac screening safeguarding infants born prematurely.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/echo.webp",
        caption: "Bedside neonatal echocardiography evaluating newborn heart adaptation safely.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/nutrition.webp",
        caption: "Lactation and newborn nutrition guidance preparing parents for confident home care.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/diagnostics.webp",
        caption: "Micro-sample neonatal laboratory diagnostics minimising discomfort for tiny patients.",
      },
      {
        src: "/images/news-media/caregiver-conversation.webp",
        caption: "Daily family briefings keeping parents informed and reassured throughout the NICU journey.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/community.webp",
        caption: "Regional referral coordination bringing Level III neonatal care closer to Malnad families.",
      },
      {
        src: "/images/clinical-library/nh-palette/cards/report.webp",
        caption: "Structured developmental follow-up calendar handed over at safe discharge.",
      },
    ],
    storyBlocks: [
      {
        eyebrow: "Level III NICU · Shivamogga",
        title: "Round-the-clock neonatal precision closer to home",
        summary:
          "Sahyadri Narayana Multispeciality Hospital’s Level III NICU supported the preterm twins through gentle respiratory ventilation, temperature stabilisation, and nutrition monitoring so families in Shivamogga did not need to travel hours for tertiary newborn care.",
        highlights: [
          "24×7 neonatologist and specialised NICU nursing coverage",
          "Family-centred kangaroo mother care and lactation support",
          "Structured neuro-developmental follow-up after homecoming",
        ],
        image: "/images/news-media/shivamogga-neonatal-team.webp",
        imageAlt: "Neonatal clinical team celebrating preterm twins returning home in Shivamogga",
        ctaLabel: "Read Full Story",
        ctaHref: "/news-media/preterm-twins-return-home-after-neonatal-care-in-shivamogga",
      },
      {
        eyebrow: "Paediatric Continuity",
        title: "Supporting families well beyond hospital discharge",
        summary:
          "Every NICU graduate receives scheduled paediatric growth, vision, hearing, and immunisation checkups to ensure healthy long-term childhood milestones.",
        image: "/images/news-media/pediatric-follow-up.webp",
        imageAlt: "Paediatric follow-up checkup supporting healthy child growth",
        ctaLabel: "Explore Clinical Excellence",
        ctaHref: "/news-media/category/clinical-excellence",
      },
    ],
    coverageLinks: [
      {
        publication: "KLive News",
        title: "Preterm twins return home after neonatal care in Shivamogga",
        href: "https://klive.news/2026/12/02/80263/",
      },
    ],
  },
];

export function getNewsEventAlbumBySlug(slug: string): NewsEventAlbum | null {
  return NEWS_EVENT_ALBUMS.find((album) => album.slug === slug) ?? null;
}

export function getOtherNewsEventAlbums(slug: string): NewsEventAlbum[] {
  return NEWS_EVENT_ALBUMS.filter((album) => album.slug !== slug);
}
