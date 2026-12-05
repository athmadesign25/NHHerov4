/**
 * Clinical Research hub content.
 * NOTE: copy below is placeholder editorial text — replace with approved
 * Narayana Health Clinical Research content before launch.
 */
export interface ClinicalResearchSection {
  heading: string;
  body: string;
  points?: string[];
  /** Renders each entry as a bold name with the designation below it */
  people?: { name: string; role: string }[];
}

export interface ClinicalResearchPage {
  slug: string;
  /** When set, the card links here instead of /clinical-research/<slug> */
  href?: string;
  title: string;
  /** Short line shown on the hub card */
  summary: string;
  heroImage: string;
  mobileHeroImage: string;
  heroImageAlt: string;
  heroSubtext: string;
  sections: ClinicalResearchSection[];
}

export const CLINICAL_RESEARCH_HERO = {
  title: "Clinical Research",
  subtext:
    "Advancing patient care through ethical, high-quality clinical trials and translational research — conducted across Narayana Health's network of hospitals.",
  image: "/images/heroes/clinical-research-lab.webp",
  mobileImage: "/images/heroes/clinical-research-lab-mobile.webp",
};

export const CLINICAL_RESEARCH_PAGES: ClinicalResearchPage[] = [
  {
    slug: "expertise",
    title: "Expertise",
    summary: "Therapeutic areas and trial experience",
    heroImage: "/images/heroes/clinical-research/expertise.webp",
    mobileHeroImage: "/images/heroes/clinical-research/expertise-mobile.webp",
    heroImageAlt: "A physician reviewing cardiac scans",
    heroSubtext:
      "Narayana Health has more than a decade of experience in providing test es; the resultant medical expertise and high standards carry over to the clinical research department.",
    sections: [
      {
        heading: "Key features of the clinical research department include",
        body: "",
        points: [
          "Impeccable integrity for research ethics and data quality.",
          "Institutional Ethics Committee with DCGI and USFDA (FWA) recognition.",
          "Scientific Committee assistance for pharma-sponsored, investigator-initiated, and student thesis.",
          "Support to achieve Quality standards of ICH GCP, Schedule Y, ICMR and applicable national and global guidelines.",
        ],
      },
      {
        heading: "Key Specialties",
        body: "",
        points: [
          "Cardiology", "Medical ICU", "Pulmonology", "Cardiothoracic Surgery", "Nephrology",
          "Radiology", "Echocardiology", "Neurology", "Vascular Surgery", "Gastroenterology",
          "Oncology", "Gynaecology", "Orthopaedics",
        ],
      },
    ],
  },
  {
    slug: "services",
    title: "Services",
    summary: "End-to-end clinical trial support",
    heroImage: "/images/heroes/clinical-research/services.webp",
    mobileHeroImage: "/images/heroes/clinical-research/services-mobile.webp",
    heroImageAlt: "A researcher examining charts on a monitor",
    heroSubtext:
      "Listing With extensive facilities and a dedicated team, the clinical research department covers a wide range of services which includes clinical trials, statistical analysis, pharmacovigilance and data management.",
    sections: [
      {
        heading: "Clinical Trial and Studies",
        body: "",
        points: [
          "Phases II, III, IV Clinical Trials",
          "Fellow of National Board Projects",
          "Investigator Initiated Trials",
          "Clinical Registries",
          "Diplomate of National Board Projects",
          "Medical Device and Diagnostics Validation",
          "BABE Studies",
          "Protocol Development for Research Questions",
          "Diplomate of National Board Projects",
        ],
      },
      {
        heading: "Biostatistics",
        body: "",
        points: [
          "Statistical Planning and Sample Size Calculation",
          "Develop Statistical Analysis Planning",
          "Support Electronic Data Transfer",
          "Statistical Programming and Analysis",
          "Interpretation of Statistical Variables",
          "Develop Statistical Report and Summaries",
        ],
      },
      {
        heading: "Pharmacovigilance",
        body: "",
        points: [
          "Medical Monitoring",
          "Literature Reviews and Medical Narratives",
          "Assist in Filling CIOMS & PSUR’s",
          "Signal Detection and Trend Analysis",
        ],
      },
      {
        heading: "Data Management",
        body: "",
        points: [
          "In-House Database & Study Setup",
          "PV, PK & PD Services",
          "Database Design and Study Setup",
          "Clinical Trial Data Entry and Validation",
          "Electronic Source Documentation",
          "Query Handling and Resolution",
          "Support Study Team for Efficient Handling of Database Lock",
        ],
      },
    ],
  },
  {
    slug: "clients",
    title: "Clients",
    summary: "Partnering with sponsors and CROs",
    heroImage: "/images/heroes/clinical-research/clients.webp",
    mobileHeroImage: "/images/heroes/clinical-research/clients-mobile.webp",
    heroImageAlt: "A research coordinator and a study partner discussing a folder",
    heroSubtext:
      "Narayana Health’s clinical research department is proud to have work",
    sections: [
      {
        heading: "Who we work with",
        body: "Our research office is set up to work with a broad set of partners, from global sponsors to academic collaborators.",
        points: ["Pharmaceutical & biotech sponsors", "Medical device companies", "Contract research organisations (CROs)", "Academic & government research bodies"],
      },
      {
        heading: "Working together",
        body: "Reach out to our research office to discuss feasibility, timelines and site capabilities for your study.",
      },
    ],
  },
  {
    slug: "facilities",
    title: "Facilities",
    summary: "Infrastructure built for research",
    heroImage: "/images/heroes/clinical-research/facilities.webp",
    mobileHeroImage: "/images/heroes/clinical-research/facilities-mobile.webp",
    heroImageAlt: "A clinical laboratory bench with an analyzer and sample tubes",
    heroSubtext:
      "As part of the Narayana Health group, the clinical research departments",
    sections: [
      {
        heading: "Key Advantages and Facilities include",
        body: "",
        points: [
          "State-of-the-art Infrastructure",
          "Data Management",
          "Central Lab",
          "NABH Approved Facility",
          "Data Storage",
          "Power Backup",
          "Ethics Committee",
          "Networked Facilities",
          "Dedicated Staff",
          "GCP Trained Professionals",
          "Clinical Pharmacy",
          "Drug Storage",
          "Expert Clinicians",
          "ICU & MICU Facilities",
        ],
      },
    ],
  },
  {
    slug: "research-team",
    title: "Research Team",
    summary: "Investigators and research professionals",
    heroImage: "/images/heroes/clinical-research/research-team.webp",
    mobileHeroImage: "/images/heroes/clinical-research/research-team-mobile.webp",
    heroImageAlt: "Three clinical research colleagues in discussion",
    heroSubtext:
      "The clinical research team at Narayana Health is spread across its facilities and is composed of dedicated professionals with extensive experience in their fields. The team is also complemented by the experience and expertise of Narayana Health's medical professionals.",
    sections: [
      {
        heading: "Research Team",
        body: "",
        people: [
          { name: "Dr. Pradeep Narayan", role: "Chief Scientific Officer" },
          { name: "Mr Karthikeyan R", role: "Senior Manager" },
          { name: "Dr Vikneswaran G", role: "Associate Consultant" },
          { name: "Dr Safeena Kulsum", role: "Research Scientist" },
          { name: "Deepthi KB", role: "Ethics Committee" },
          { name: "Dr Snehali Majumder", role: "Research Scientist" },
          { name: "Mr Vinod Belagere Ramesh", role: "Data Manager" },
        ],
      },
    ],
  },
  {
    slug: "contact-us",
    href: "/contact-us",
    title: "Contact Us",
    summary: "Talk to our research office",
    heroImage: "/images/contact/contact-coordinator.webp",
    mobileHeroImage: "/images/contact/contact-coordinator-mobile.webp",
    heroImageAlt: "Patient support coordinator wearing a headset at a hospital reception desk",
    heroSubtext:
      "Have a query? Don't hesitate to contact us. We're dedicated to providing prompt and helpful responses.",
    sections: [
      {
        heading: "Get in touch",
        body: "For study enquiries, site feasibility or partnership discussions, write to our research office.",
        points: ["Email: info@narayanahealth.org", "Phone: 1800 309 0309"],
      },
      {
        heading: "Participant enquiries",
        body: "If you are a patient interested in taking part in a clinical study, please speak with your treating doctor or contact us using the details above.",
      },
    ],
  },
];

export function getClinicalResearchHref(page: ClinicalResearchPage) {
  return page.href ?? `/clinical-research/${page.slug}`;
}

/** Only pages without an external `href` have their own sub-page. */
export function getClinicalResearchPage(slug: string) {
  return CLINICAL_RESEARCH_PAGES.find((p) => p.slug === slug && !p.href);
}
