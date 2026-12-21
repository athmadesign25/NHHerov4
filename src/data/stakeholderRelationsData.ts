import docsData from "./stakeholderRelationsDocs.json";

export type ContactLink = {
  kind: "phone" | "email" | "web" | "directions";
  label: string;
  href: string;
};

export type DocLink = { name: string; href: string };
export type DocGroup = { title: string; docs: DocLink[] };
export type YearGroup = { label: string; groups: DocGroup[] };

export type StakeholderBlock =
  | { type: "years"; items: YearGroup[] }
  | { type: "committees"; items: { title: string; members: { name: string; role: string }[] }[] }
  | { type: "nodal"; title: string; subtitle: string; name: string; role: string; email: string }
  | { type: "card"; title: string; subtitle?: string; text?: string; links?: ContactLink[] }
  | { type: "heading"; text: string }
  | { type: "callout"; title: string; text?: string; links?: ContactLink[] }
  | { type: "cardRow"; cards: { title: string; text: string; links: ContactLink[] }[] };

export interface StakeholderRelationsSection {
  /** Anchor id used by the "On This Page" rail */
  id: string;
  /** Label shown in the rail */
  label: string;
  /** Heading shown in the content column */
  heading: string;
  /** Paragraphs */
  paragraphs?: string[];
  /** Optional bullet list */
  points?: string[];
  /** Structured content blocks (cards, callouts, contact rows) */
  blocks?: StakeholderBlock[];
}

export const STAKEHOLDER_RELATIONS_HERO = {
  title: "Stakeholder Relations",
  image: "/images/heroes/stakeholder-review.webp",
  mobileImage: "/images/heroes/stakeholder-review-mobile.webp",
  // TODO(content): replace with approved copy from Narayana Health.
  subtext: "Reports, disclosures and updates for the investors and stakeholders of Narayana Health.",
};

/** Side-panel labels, in the order shown on the reference pages. */
const SIDE_PANEL_LABELS = [
  "Stakeholder Relations",
  "Annual Reports",
  "CSR Projects",
  "Financial Results",
  "Result Release",
  "Investor Presentations",
  "Earnings Call Audio & Transcripts",
  "Shareholding Pattern",
  "Company Announcements",
  "Board Committees",
  "Statutory Announcements",
  "Compliances",
  "AGM Notice",
  "Postal Ballot Notice",
  "Codes, Policies, Terms, MOA & AOA",
  "Important Shareholder Information",
  "IEPF",
  "Unpaid/Unclaimed Dividend Information",
  "Credit Rating",
  "Related Party Transactions",
  "Sustainability",
  "Annual Return",
  "Non-convertible Debentures",
  "Dividend",
  "Scheme of Amalgamation 2024",
  "Disclosure under Regulation 46 & 62 of the SEBI (LODR) Regulations",
  "Demerger 2026",
  "Investor Service Forms",
];

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const OVERVIEW_BLOCKS: StakeholderBlock[] = [
  {
    type: "card",
    title: "For any investor-related queries, please contact:",
    links: [
      { kind: "phone", label: "08050009318", href: "tel:08050009318" },
      { kind: "email", label: "investorrelations@narayanahealth.org", href: "mailto:investorrelations@narayanahealth.org" },
    ],
  },
  { type: "heading", text: "Contact Details of Registrar and Share Transfer Agent – KFin Technologies Limited" },
  {
    type: "card",
    title: "Stakeholder Relations",
    text: "KFin Technologies Ltd. 6th, 23rd, 24th & 25th Floors, South Tower Rajapushpa, West Avenue, Survey No. 115 Kokapet, Serilingampally Mandal Kokapet, Serilingampally Mandal Ranga Reddy District, Telangana 500075",
    links: [
      { kind: "phone", label: "180 0309 4001", href: "tel:18003094001" },
      { kind: "email", label: "einward.ris@kfintech.com", href: "mailto:einward.ris@kfintech.com" },
      { kind: "web", label: "https://www.kfintech.com", href: "https://www.kfintech.com" },
      {
        kind: "directions",
        label: "Get Directions",
        href: "https://www.google.com/maps?q=17.397908,78.3398418",
      },
    ],
  },
  {
    type: "callout",
    title: "Shareholders can Download Kprism App",
    text: "To check Dividend status, request for annual reports, change of address, change / update Bank mandate and download standard forms.",
  },
  {
    type: "cardRow",
    cards: [
      {
        title: "Corporate Office",
        text: "9th & 8th Floor, Plot No. 84, Phase 1, West Avenue – 1, Electronics City, Bengaluru, 560100.",
        links: [
          {
            kind: "directions",
            label: "Get Directions",
            href: "https://www.google.com/maps?q=12.8453024,77.6617755",
          },
        ],
      },
      {
        title: "Registered Office",
        text: "258/A, Bommasandra Industrial Area, Anekal Taluk, Bangalore 560099",
        links: [
          {
            kind: "directions",
            label: "Get Directions",
            href: "https://www.google.com/maps?q=12.81171128981371,77.69329502312483",
          },
        ],
      },
    ],
  },
  {
    type: "callout",
    title: "Investors may lodge complaints on SEBI SCORES portal:",
    links: [{ kind: "web", label: "https://scores.sebi.gov.in", href: "https://scores.sebi.gov.in" }],
  },
  {
    type: "callout",
    title: "For any investor grievance, click on the link below to access the SMART Online Resolution of Dispute Portal:",
    links: [{ kind: "web", label: "https://smartodr.in/login", href: "https://smartodr.in/login" }],
  },
];

/**
 * Section content for every tab except the overview was captured from
 * https://www.narayanahealth.org/stakeholder-relations/<tab> (snapshot in stakeholderRelationsDocs.json).
 * Document links point at the files hosted by the live site.
 */
const DOCS = docsData as unknown as Record<string, StakeholderBlock[]>;

export const STAKEHOLDER_RELATIONS_SECTIONS: StakeholderRelationsSection[] = SIDE_PANEL_LABELS.map((label) => {
  const id = slugify(label);
  const isOverview = label === "Stakeholder Relations";
  const blocks = isOverview ? OVERVIEW_BLOCKS : DOCS[id];
  return {
    id,
    label,
    heading: label,
    paragraphs: blocks ? undefined : ["Content to be added."],
    blocks,
  };
});

export interface StakeholderDocEntry {
  /** URL slug of the document detail page, unique within its section */
  slug: string;
  sectionId: string;
  sectionLabel: string;
  year: string;
  group: string;
  name: string;
  href: string;
}

/** Every document across all sections, each with a stable slug for its detail page. */
export const STAKEHOLDER_DOCS: StakeholderDocEntry[] = (() => {
  const out: StakeholderDocEntry[] = [];
  for (const s of STAKEHOLDER_RELATIONS_SECTIONS) {
    const seen = new Map<string, number>();
    for (const b of s.blocks ?? []) {
      if (b.type !== "years") continue;
      for (const y of b.items) {
        for (const g of y.groups) {
          for (const d of g.docs) {
            const base = slugify(`${y.label} ${g.title} ${d.name}`) || "document";
            const n = (seen.get(base) ?? 0) + 1;
            seen.set(base, n);
            out.push({
              slug: n === 1 ? base : `${base}-${n}`,
              sectionId: s.id,
              sectionLabel: s.label,
              year: y.label,
              group: g.title,
              name: d.name,
              href: d.href,
            });
          }
        }
      }
    }
  }
  return out;
})();

/** Detail-page URL for a document, looked up by its file link within a section. */
export function stakeholderDocPath(sectionId: string, href: string, year: string, name: string) {
  const entry = STAKEHOLDER_DOCS.find(
    (d) => d.sectionId === sectionId && d.href === href && d.year === year && d.name === name,
  );
  return entry ? `/stakeholder-relations/${sectionId}/${entry.slug}` : href;
}
