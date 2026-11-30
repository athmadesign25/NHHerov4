/**
 * /ds-lab index.
 *
 * One entry point to the design system: the token sheets, the component
 * proof sheets, and an honest statement of what is and is not componentized
 * yet. The last part matters more than the first two -- the blocks table
 * below is the reason this page exists rather than a list of four links.
 *
 * Counts here are from the import graph at the time of writing and are
 * stated as measurements, not estimates. They will drift; when they do,
 * re-run `node scripts/find-orphans.mjs` and the greps noted in the commit.
 */

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./index.module.css";
import { LabNav } from "./LabNav";

type Sheet = {
  href: string;
  name: string;
  desc: string;
  meta: string;
};

const SHEETS: Sheet[] = [
  {
    href: "/ds-lab/tokens",
    name: "Tokens",
    desc:
      "Colour, alpha ramp, typography, elevation, blur, radius, spacing, " +
      "motion and states. Read off :root at runtime, so it cannot disagree " +
      "with globals.css.",
    meta: "303 custom properties",
  },
  {
    href: "/ds-lab/components",
    name: "Components",
    desc:
      "The thirteen primitives, every state rendered: IconButton, Badge, " +
      "CountBadge, FormField, Switch, Skeleton, EmptyState, Spinner, " +
      "VideoFeature, BentoGrid, SectionHeader, StatStrip, Toast.",
    meta: "13 primitives",
  },
  {
    href: "/ds-lab/button",
    name: "Button",
    desc:
      "Emphasis x surface as the grid it actually is. Shows why there is no " +
      "light-mode glass, and where \"inverse\" went.",
    meta: "3 x 3 x 2 axes",
  },
  {
    href: "/ds-lab/dialog",
    name: "Dialog",
    desc:
      "The Radix prototype beside the hand-rolled one, same props and same " +
      "stylesheet. Built to decide whether Radix earns its place.",
    meta: "decision pending",
  },
];

/**
 * A block-level pattern, scored on two axes that are usually conflated.
 *
 *   contract  is there ONE content shape? This is the CMS/schema question.
 *             A doctor is one entity with one card contract -- name,
 *             speciality, experience, hospital, portrait, action -- no matter
 *             how many times the markup was retyped.
 *   code      is there ONE implementation? This is the engineering question.
 *
 * They come apart constantly, and only reporting `code` understates what
 * exists: most of these ARE components at the schema level already, which is
 * exactly what a CMS binds to. The work remaining is making the code agree.
 */
type Block = {
  name: string;
  contract: "single" | "diverged" | "control";
  code: "shared" | "partial" | "none";
  reach: string;
  where: string;
  note: string;
};

const BLOCKS: Block[] = [
  {
    name: "Doctor card",
    contract: "single",
    code: "partial",
    reach: "1 shared + ~6 inlined",
    where: "search/designs/d20/DoctorCard.tsx",
    note:
      "One Doctor contract, and d20/DoctorCard is a real prop-driven " +
      "component -- it is what renders DoctorCard_baseline, and d21 and d3 " +
      "both import it. The detail pages do not: articles, diseases, " +
      "symptoms, diagnostics, hospitals and procedures each inline their own " +
      "refDoctorCard, and BlogMedicalExperts has a seventh copy with a " +
      "hardcoded doctor list.",
  },
  {
    name: "Hospital card + carousel",
    contract: "single",
    code: "shared",
    reach: "7 importers",
    where: "ui/HospitalCarousel.tsx",
    note:
      "HospitalCard is exported and reused by NearbyClinicalCarousels. The " +
      "closest thing to a finished entity card today.",
  },
  {
    name: "Entity card (disease, symptom, diagnostic, treatment)",
    contract: "single",
    code: "none",
    reach: "5 copies",
    where: "procedureCard, inlined",
    note:
      "Four content types sharing one card contract, and the markup and " +
      "class names are identical across five detail stylesheets -- the CSS " +
      "differs by a single declaration. One component, retyped five times.",
  },
  {
    name: "Article / blog card",
    contract: "single",
    code: "partial",
    reach: "4 implementations",
    where: "blog/BlogArticleCard.tsx",
    note:
      "BlogArticleCard is the good one -- typed props, media variants, " +
      "fallbacks. Three other renderings of the same contract exist beside it.",
  },
  {
    name: "CTA banner",
    contract: "diverged",
    code: "shared",
    reach: "18 importers",
    where: "blog/BlogCtaBanner.tsx",
    note:
      "One component, but the contract is not extracted: all six default " +
      "strings are baked into the signature and overridden inline at about " +
      "eight sites. Every CTA headline on the site is a JSX literal.",
  },
  {
    name: "Breadcrumbs",
    contract: "single",
    code: "shared",
    reach: "22 importers",
    where: "ui/Breadcrumbs.tsx",
    note:
      "The most-reused component in the repo -- but 100% inline styles with " +
      "no CSS module, and hover is a JS colour mutation. Shared, not done.",
  },
  {
    name: "FAQ accordion",
    contract: "single",
    code: "shared",
    reach: "9 importers",
    where: "ui/SpecialityFAQ.tsx",
    note: "Genuinely reused across speciality, emergency and detail pages.",
  },
  {
    name: "Avatar",
    contract: "single",
    code: "partial",
    reach: "10 + 9 importers",
    where: "features/booking/{design17,shared}/MemberAvatar.tsx",
    note:
      "Two copies of the same 16-line component, imported separately. Size " +
      "is a free number rather than a scale.",
  },
  {
    name: "Library + detail page templates",
    contract: "single",
    code: "none",
    reach: "5 + 6 copies",
    where: "app/{diseases,symptoms,...}",
    note:
      "One listing contract and one detail contract, across about 25,000 " +
      "lines that are five and six copies of them. Diseases and symptoms " +
      "were merged; the rest have not been.",
  },
  {
    name: "Chip / tag",
    contract: "control",
    code: "shared",
    reach: "12 via composes",
    where: "ui/search-location/ControlChip.module.css",
    note:
      "A control, not content -- no CMS contract. The most state-complete " +
      "thing in the repo and the bar everything else should meet.",
  },
  {
    name: "Carousel",
    contract: "control",
    code: "none",
    reach: "33 files",
    where: "no shared base",
    note:
      "A container, so it carries no contract of its own -- it holds other " +
      "cards. Six independent mechanisms sharing zero code: a 5-slot " +
      "absolute track, CSS scroll-snap, drag + swipePower, a tab cross-fade " +
      "and two interval cross-faders. Largest single effort remaining.",
  },
  {
    name: "Overlay base (dialog, sheet, popover)",
    contract: "control",
    code: "partial",
    reach: "4 stacks",
    where: "ui/HealthDialog + Radix prototype",
    note:
      "Native <dialog>, a hand-rolled portal, CSS popover and the booking " +
      "focus system. Scroll-lock plus Lenis stop/start is copied about " +
      "fifteen times. The Radix prototype is the proposed answer.",
  },
];

const CONTRACT: Record<Block["contract"], { label: string; tone: "success" | "warning" | "neutral" }> = {
  single: { label: "one shape", tone: "success" },
  diverged: { label: "not extracted", tone: "warning" },
  control: { label: "n/a — control", tone: "neutral" },
};

const CODE: Record<Block["code"], { label: string; tone: "success" | "warning" | "danger" }> = {
  shared: { label: "shared", tone: "success" },
  partial: { label: "partial", tone: "warning" },
  none: { label: "not yet", tone: "danger" },
};

export default function DsLabIndex() {
  return (
    <main className={styles.page}>
      <LabNav current="/ds-lab" />
      <h1 className={styles.title}>Design system</h1>
      <p className={styles.lede}>
        Everything built so far, and an honest account of what is still
        bespoke. The tokens have been in place for a while; the component
        layer beneath them is new and partial.
      </p>

      <section className={styles.section}>
        <SectionHeader
          as="h2"
          eyebrow="Proof sheets"
          eyebrowTone="muted"
          size="sm"
          title="Rendered, not documented"
          subtitle="Each sheet renders real components in every state, so it cannot drift from the code the way a prop table does."
        />
        <div className={styles.sheets}>
          {SHEETS.map((s) => (
            <Link key={s.href} href={s.href} className={styles.sheet}>
              <span className={styles.sheetName}>{s.name}</span>
              <span className={styles.sheetDesc}>{s.desc}</span>
              <span className={styles.sheetMeta}>{s.meta}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>The catalogue</h2>
        <p className={styles.sectionNote}>
          The read-only audit the componentization was planned from, with
          screenshots of every cluster. These are static captures of the
          codebase as audited — they do not re-render, which is the point:
          they are the record of what was there when the decisions were made.
        </p>
        <div className={styles.artefacts}>
          <a className={styles.artefact} href="/design-system/catalogue.html">
            <span className={styles.sheetName}>Component catalogue</span>
            <span className={styles.sheetDesc}>
              45 clusters across atoms, molecules, cards and sections, each
              with a screenshot and the files that implement it. This is what
              the merge decisions were taken against.
            </span>
            <span className={styles.sheetMeta}>30 captures · opens static</span>
          </a>
          <a
            className={styles.artefact}
            href="/design-system/structural-sheet.html"
          >
            <span className={styles.sheetName}>Structural sheet</span>
            <span className={styles.sheetDesc}>
              Every section fingerprinted by its slot signature
              (media-left·h2·body·cards4·cta3), so blocks that look alike but
              are coded differently sort next to each other.
            </span>
            <span className={styles.sheetMeta}>133 captures · opens static</span>
          </a>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Blocks &amp; entity components</h2>
        <p className={styles.sectionNote}>
          The layer above the primitives. Scored on two axes, because they are
          usually conflated and the answer differs:{" "}
          <strong>contract</strong> asks whether there is one content shape —
          the CMS and schema question — and <strong>code</strong> asks whether
          there is one implementation. Most of these are already a single
          component at the schema level, which is what a CMS binds to; the
          code is what has not caught up. Measured from the import graph, not
          estimated.
        </p>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <colgroup>
              <col className={styles.colBlock} />
              <col className={styles.colStatus} />
              <col className={styles.colStatus} />
              <col className={styles.colReach} />
              <col className={styles.colWhere} />
              <col className={styles.colNote} />
            </colgroup>
            <thead>
              <tr>
                <th scope="col">Block</th>
                <th scope="col">Contract</th>
                <th scope="col">Code</th>
                <th scope="col" className={styles.num}>Reach</th>
                <th scope="col">Lives at</th>
                <th scope="col">What is actually true</th>
              </tr>
            </thead>
            <tbody>
              {BLOCKS.map((b) => {
                const contract = CONTRACT[b.contract];
                const code = CODE[b.code];
                return (
                  <tr key={b.name}>
                    <td>{b.name}</td>
                    <td>
                      <Badge tone={contract.tone} size="sm">
                        {contract.label}
                      </Badge>
                    </td>
                    <td>
                      <Badge tone={code.tone} size="sm">{code.label}</Badge>
                    </td>
                    <td className={styles.num}>{b.reach}</td>
                    <td className={styles.path}>{b.where}</td>
                    <td>{b.note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className={styles.legend}>
          <span>
            <strong>Contract</strong> — <em>one shape</em>: a single content
            contract, whatever the code does. <em>not extracted</em>: the
            shape exists but is hardcoded. <em>n/a</em>: a control or
            container, so it carries no content.
          </span>
          <span>
            <strong>Code</strong> — <em>shared</em>: one implementation,
            imported. <em>partial</em>: shared but duplicated or incomplete.{" "}
            <em>not yet</em>: copied per page.
          </span>
        </p>
      </section>
    </main>
  );
}
