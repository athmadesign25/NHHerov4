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

/** Status of a block-level pattern. Measured, not guessed. */
type Block = {
  name: string;
  state: "shared" | "partial" | "bespoke";
  count: string;
  where: string;
  note: string;
};

const BLOCKS: Block[] = [
  {
    name: "Breadcrumbs",
    state: "shared",
    count: "22 importers",
    where: "ui/Breadcrumbs.tsx",
    note:
      "The most-reused component in the repo — but 100% inline styles with " +
      "no CSS module, and hover is a JS colour mutation. Shared, not done.",
  },
  {
    name: "CTA banner",
    state: "shared",
    count: "18 importers",
    where: "blog/BlogCtaBanner.tsx",
    note:
      "All six default strings are baked into the signature, then overridden " +
      "inline at about eight sites. Every CTA headline on the site is a JSX " +
      "literal.",
  },
  {
    name: "Hospital card + carousel",
    state: "shared",
    count: "7 importers",
    where: "ui/HospitalCarousel.tsx",
    note:
      "HospitalCard is exported and reused by NearbyClinicalCarousels. The " +
      "closest thing to a real entity card today.",
  },
  {
    name: "FAQ accordion",
    state: "shared",
    count: "9 importers",
    where: "ui/SpecialityFAQ.tsx",
    note: "Genuinely reused across speciality, emergency and detail pages.",
  },
  {
    name: "Chip / tag",
    state: "shared",
    count: "12 via composes",
    where: "ui/search-location/ControlChip.module.css",
    note:
      "The most state-complete control in the repo, shared through CSS " +
      "composes. This is the bar everything else should meet.",
  },
  {
    name: "Avatar",
    state: "partial",
    count: "10 + 9 importers",
    where: "features/booking/{design17,shared}/MemberAvatar.tsx",
    note:
      "Two copies of the same 16-line component, imported separately. Size " +
      "is a free number rather than a scale.",
  },
  {
    name: "Doctor card",
    state: "bespoke",
    count: "~24 files",
    where: "no shared component",
    note:
      "Seven independent implementations. refDoctorCard is inlined verbatim " +
      "in five detail pages, plus a sixth copy as BlogMedicalExperts with " +
      "its own hardcoded doctor list. The densest duplication on the site.",
  },
  {
    name: "Carousel",
    state: "bespoke",
    count: "33 files",
    where: "no shared base",
    note:
      "Six independent mechanisms sharing zero code: a 5-slot absolute " +
      "track, CSS scroll-snap, drag + swipePower, a tab cross-fade and two " +
      "interval cross-faders. Largest single effort remaining.",
  },
  {
    name: "Entity cards (disease, symptom, diagnostic, treatment)",
    state: "bespoke",
    count: "5 copies",
    where: "procedureCard, inlined",
    note:
      "Identical markup and class names inlined across five detail " +
      "stylesheets. The CSS differs by one declaration.",
  },
  {
    name: "Library + detail page templates",
    state: "bespoke",
    count: "5 + 6 copies",
    where: "app/{diseases,symptoms,…}",
    note:
      "About 25,000 lines of CSS that is five copies of one listing template " +
      "and six of one detail template. Diseases and symptoms were merged; " +
      "the rest have not been.",
  },
  {
    name: "Overlay base (dialog, sheet, popover)",
    state: "partial",
    count: "4 stacks",
    where: "ui/HealthDialog + Radix prototype",
    note:
      "Native <dialog>, a hand-rolled portal, CSS popover and the booking " +
      "focus system. Scroll-lock plus Lenis stop/start is copied about " +
      "fifteen times. The Radix prototype is the proposed answer.",
  },
];

const STATE_LABEL: Record<Block["state"], { label: string; tone: "success" | "warning" | "danger" }> = {
  shared: { label: "shared", tone: "success" },
  partial: { label: "partial", tone: "warning" },
  bespoke: { label: "not yet", tone: "danger" },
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
        <h2 className={styles.sectionTitle}>Blocks &amp; entity components</h2>
        <p className={styles.sectionNote}>
          The layer above the primitives — doctor cards, carousels, entity
          cards, page templates. Most of it is <strong>not</strong>{" "}
          componentized yet: these are measurements from the import graph, not
          a plan. A few things are genuinely shared; the rest is still copied
          per page, which is what the primitives are groundwork for.
        </p>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <colgroup>
              <col className={styles.colBlock} />
              <col className={styles.colStatus} />
              <col className={styles.colReach} />
              <col className={styles.colWhere} />
              <col className={styles.colNote} />
            </colgroup>
            <thead>
              <tr>
                <th scope="col">Block</th>
                <th scope="col">Status</th>
                <th scope="col" className={styles.num}>Reach</th>
                <th scope="col">Lives at</th>
                <th scope="col">What is actually true</th>
              </tr>
            </thead>
            <tbody>
              {BLOCKS.map((b) => {
                const s = STATE_LABEL[b.state];
                return (
                  <tr key={b.name}>
                    <td>{b.name}</td>
                    <td>
                      <Badge tone={s.tone} size="sm">{s.label}</Badge>
                    </td>
                    <td className={styles.num}>{b.count}</td>
                    <td className={styles.path}>{b.where}</td>
                    <td>{b.note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className={styles.legend}>
          <span><strong>shared</strong> — one implementation, imported.</span>
          <span><strong>partial</strong> — shared but duplicated or incomplete.</span>
          <span><strong>not yet</strong> — copied per page; no component exists.</span>
        </p>
      </section>
    </main>
  );
}
