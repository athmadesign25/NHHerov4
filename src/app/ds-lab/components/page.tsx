"use client";

/**
 * Component proof sheet.
 *
 * Every state of the thirteen primitives, rendered. The point is the states
 * that are easy to forget -- disabled, error, empty, loading, on-dark -- so
 * they are on the page rather than in a prop table.
 */

import React from "react";
import {
  ArrowRight, Bell, Bookmark, ChevronLeft, ChevronRight, Heart,
  Inbox, MapPin, Search, Share2, ShieldCheck, Stethoscope, X,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Badge } from "@/components/ui/Badge";
import { CountBadge, CountBadgeAnchor } from "@/components/ui/CountBadge";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { Switch } from "@/components/ui/Switch";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { VideoFeature } from "@/components/ui/VideoFeature";
import { BentoGrid, BentoCell } from "@/components/ui/BentoGrid";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatStrip } from "@/components/ui/StatStrip";
import { ToastProvider, useToast } from "@/components/ui/Toast";
import type { BadgeTone, BadgeVariant } from "@/components/ui/Badge";
import type { BentoLayout } from "@/components/ui/BentoGrid";

import styles from "./page.module.css";
import { LabNav } from "../LabNav";

const TONES: BadgeTone[] = [
  "neutral", "brand", "success", "warning", "danger", "emergency", "executive",
];
const VARIANTS: BadgeVariant[] = ["solid", "soft", "outline"];
const LAYOUTS: BentoLayout[] = [
  "trio-left", "trio-right", "trio-top", "duo", "quad", "quad-feature",
];

function Section({
  title, note, children,
}: { title: string; note: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      <p className={styles.note}>{note}</p>
      {children}
    </section>
  );
}

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={styles.cell}>
      <span className={styles.label}>{label}</span>
      {children}
    </div>
  );
}

function ToastDemo() {
  const { toast } = useToast();
  return (
    <div className={styles.row}>
      <Button size="sm" onClick={() => toast({ title: "Appointment confirmed", description: "Dr Devi Shetty, 14 Dec, 10:30 AM.", tone: "success" })}>
        Success
      </Button>
      <Button size="sm" emphasis="secondary" onClick={() => toast({ title: "Slot no longer available", description: "Someone booked this slot. Pick another time.", tone: "error" })}>
        Error (assertive)
      </Button>
      <Button size="sm" emphasis="secondary" onClick={() => toast({ title: "This centre is 42km away", tone: "warning" })}>
        Warning
      </Button>
      <Button size="sm" emphasis="secondary" onClick={() => toast({ title: "Report ready", description: "Your blood panel from 2 Dec has been uploaded.", tone: "info", action: { label: "View report", onClick: () => {} } })}>
        With action
      </Button>
      <Button size="sm" emphasis="tertiary" onClick={() => toast({ title: "Stays until dismissed", duration: null })}>
        Persistent
      </Button>
    </div>
  );
}

function Sheet() {
  const [checked, setChecked] = React.useState(true);
  const [email, setEmail] = React.useState("not-an-email");

  return (
    <main className={styles.page}>
      <LabNav current="/ds-lab/components" />
      <h1 className={styles.title}>Components</h1>
      <p className={styles.lede}>
        Thirteen primitives, every state rendered. Structure follows shadcn
        where shadcn had already answered the question; the visual language,
        the tokens and the state contract are ours. Hover, tab through and
        resize — the states that matter here are the ones usually missing.
      </p>

      <Section
        title="IconButton"
        note={
          <>
            Three sizes, down from eight in the wild (28/32/34/38/40/42/44px
            across 56 class names). It composes Button&apos;s base and state
            rules, so the hover lift and focus ring can only be defined once.
            Below 44px the hit area grows on touch devices without the box
            changing.
          </>
        }
      >
        <div className={styles.stack}>
          <Cell label="sizes — sm 32 / md 40 / lg 48">
            <div className={styles.row}>
              <IconButton size="sm" label="Previous"><ChevronLeft /></IconButton>
              <IconButton size="md" label="Previous"><ChevronLeft /></IconButton>
              <IconButton size="lg" label="Previous"><ChevronLeft /></IconButton>
            </div>
          </Cell>
          <Cell label="emphasis × shape, and disabled">
            <div className={styles.row}>
              <IconButton emphasis="primary" label="Search"><Search /></IconButton>
              <IconButton emphasis="secondary" label="Share"><Share2 /></IconButton>
              <IconButton emphasis="tertiary" label="Save"><Bookmark /></IconButton>
              <IconButton shape="rounded" label="Next"><ChevronRight /></IconButton>
              <IconButton tone="emergency" emphasis="primary" label="Emergency"><Heart /></IconButton>
              <IconButton label="Close" disabled><X /></IconButton>
            </div>
          </Cell>
          <div className={styles.grid}>
            <div className={`${styles.ground} ${styles.groundDark}`}>
              <div className={styles.row}>
                <IconButton surface="dark" emphasis="primary" label="Search"><Search /></IconButton>
                <IconButton surface="dark" emphasis="secondary" label="Share"><Share2 /></IconButton>
                <IconButton surface="dark" emphasis="tertiary" label="Save"><Bookmark /></IconButton>
              </div>
            </div>
            <div className={`${styles.ground} ${styles.groundMedia}`}>
              <div className={styles.row}>
                <IconButton surface="media" emphasis="primary" label="Search"><Search /></IconButton>
                <IconButton surface="media" emphasis="secondary" label="Share"><Share2 /></IconButton>
                <IconButton surface="media" emphasis="tertiary" label="Save"><Bookmark /></IconButton>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section
        title="Badge"
        note={
          <>
            A static marker — never clickable. A category the user can act on
            is <strong>ControlChip</strong>, which already exists; a number is{" "}
            <strong>CountBadge</strong>, below. Tone names the meaning,
            variant names how loud it is, so a new semantic colour costs one
            row rather than three.
          </>
        }
      >
        <div className={styles.stack}>
          {VARIANTS.map((v) => (
            <Cell key={v} label={v}>
              <div className={styles.row}>
                {TONES.map((t) => (
                  <Badge key={t} tone={t} variant={v}>{t}</Badge>
                ))}
              </div>
            </Cell>
          ))}
          <Cell label="with icon, dot, square, and sm">
            <div className={styles.row}>
              <Badge tone="success" icon={<ShieldCheck />}>NABH Accredited</Badge>
              <Badge tone="success" dot>Available today</Badge>
              <Badge tone="brand" shape="square">New</Badge>
              <Badge tone="neutral" size="sm">24×7</Badge>
            </div>
          </Cell>
        </div>
      </Section>

      <Section
        title="CountBadge"
        note={
          <>
            A number, not a label — so it gets the behaviours a number needs
            and a label has no use for: an overflow cap, hide-at-zero, dot
            mode, and corner anchoring. Material and Ant both settled here;
            shadcn has no equivalent.
          </>
        }
      >
        <div className={styles.row}>
          <Cell label="counts & overflow">
            <div className={styles.row}>
              <CountBadge count={3} label="unread messages" />
              <CountBadge count={42} label="unread messages" />
              <CountBadge count={180} label="unread messages" />
              <CountBadge count={0} showZero label="unread messages" />
            </div>
          </Cell>
          <Cell label="count={0} renders nothing">
            <div className={styles.row}><CountBadge count={0} />—</div>
          </Cell>
          <Cell label="tone / dot / sm">
            <div className={styles.row}>
              <CountBadge count={7} tone="emergency" label="critical alerts" />
              <CountBadge count={7} tone="neutral" label="items" />
              <CountBadge count={1} dot />
              <CountBadge count={9} size="sm" label="items" />
            </div>
          </Cell>
          <Cell label="anchored">
            <div className={styles.row}>
              <CountBadgeAnchor badge={<CountBadge count={5} label="notifications" />}>
                <IconButton label="Notifications"><Bell /></IconButton>
              </CountBadgeAnchor>
              <CountBadgeAnchor badge={<CountBadge count={120} label="notifications" />}>
                <IconButton label="Notifications"><Bell /></IconButton>
              </CountBadgeAnchor>
              <CountBadgeAnchor badge={<CountBadge count={1} dot tone="emergency" />}>
                <IconButton label="Alerts"><Bell /></IconButton>
              </CountBadgeAnchor>
            </div>
          </Cell>
        </div>
      </Section>

      <Section
        title="FormField"
        note={
          <>
            The part taken from shadcn is the id wiring: one generated id
            drives <code>htmlFor</code>, <code>aria-describedby</code> and{" "}
            <code>aria-invalid</code>, so they cannot drift. Validation colour
            is set once as <code>--field-accent</code> and read by the label,
            border, ring and message. <code>--color-error</code> and the
            surface tokens were added for this — the system had no error
            colour at all.
          </>
        }
      >
        <div className={`${styles.panel} ${styles.formPanel}`}>
          <FormField label="Full name" description="As printed on your ID." required>
            <Input placeholder="Priya Raman" />
          </FormField>
          <FormField
            label="Email"
            error={email.includes("@") ? undefined : "Enter a valid email address."}
            required
          >
            <Input value={email} onChange={(e) => setEmail(e.target.value)} />
          </FormField>
          <FormField label="Phone" success="We'll send your confirmation here.">
            <Input defaultValue="+91 98450 00000" />
          </FormField>
          <FormField label="Preferred centre" warning="This centre is 42km from your pin code.">
            <Input defaultValue="NH Health City, Bommasandra" />
          </FormField>
          <FormField label="Patient ID" description="Issued at your first visit.">
            <Input defaultValue="NH-3381-204" readOnly />
          </FormField>
          <FormField label="Insurance provider" disabled description="Add a policy to enable this.">
            <Input placeholder="None on file" />
          </FormField>
          <FormField label="Reason for visit" description="Optional. Helps us route you.">
            <Textarea rows={3} placeholder="Describe your symptoms…" />
          </FormField>
          <FormField
            label="Send appointment reminders"
            description="SMS, 24 hours before."
            orientation="horizontal"
          >
            <Switch checked={checked} onCheckedChange={setChecked} name="reminders" />
          </FormField>
        </div>
      </Section>

      <Section
        title="Switch"
        note={
          <>
            Radix&apos;s prop names and its{" "}
            <code>data-state=&quot;checked|unchecked&quot;</code> hook, so
            adopting the primitive later is an import swap. A hidden mirrored
            checkbox carries the value into FormData — a <code>button</code>{" "}
            never submits. Use a checkbox instead when the change only applies
            on save.
          </>
        }
      >
        <div className={styles.row}>
          <Cell label="off / on">
            <div className={styles.row}>
              <Switch aria-label="Off" />
              <Switch defaultChecked aria-label="On" />
            </div>
          </Cell>
          <Cell label="sm">
            <div className={styles.row}>
              <Switch size="sm" aria-label="Off small" />
              <Switch size="sm" defaultChecked aria-label="On small" />
            </div>
          </Cell>
          <Cell label="disabled">
            <div className={styles.row}>
              <Switch disabled aria-label="Disabled off" />
              <Switch disabled defaultChecked aria-label="Disabled on" />
            </div>
          </Cell>
        </div>
      </Section>

      <Section
        title="Skeleton"
        note={
          <>
            A primitive, not a catalogue — there is no SkeletonCard here,
            because only the component that owns a card knows its layout. One
            sweep animation, defined once, to replace the six separate
            shimmer keyframes on the homepage. Content coming is a Skeleton;
            content that is not coming is an EmptyState.
          </>
        }
      >
        <div className={styles.grid}>
          <Cell label="primitives">
            <div className={styles.stack}>
              <Skeleton variant="circle" width="var(--space-48)" />
              <Skeleton variant="text" />
              <Skeleton variant="rect" height="var(--space-64)" />
            </div>
          </Cell>
          <Cell label="text, 3 lines (last one short)">
            <Skeleton variant="text" lines={3} />
          </Cell>
          <Cell label="composed into a card placeholder">
            <SkeletonGroup label="Loading doctor">
              <div className={styles.panel}>
                <div className={styles.row}>
                  <Skeleton variant="circle" width="var(--space-56)" />
                  <div className={`${styles.stack} ${styles.fill}`}>
                    <Skeleton variant="text" width="60%" />
                    <Skeleton variant="text" width="40%" />
                  </div>
                </div>
              </div>
            </SkeletonGroup>
          </Cell>
        </div>
      </Section>

      <Section
        title="Spinner"
        note={
          <>
            An SVG arc rather than an icon glyph: a spinner is on screen
            precisely when nothing else has loaded. Under{" "}
            <code>prefers-reduced-motion</code> it slows rather than stopping
            — a frozen spinner reads as broken.
          </>
        }
      >
        <div className={styles.row}>
          <Cell label="sizes"><div className={styles.row}>
            <Spinner size="xs" /><Spinner size="sm" /><Spinner size="md" /><Spinner size="lg" />
          </div></Cell>
          <Cell label="tones"><div className={styles.row}>
            <Spinner tone="brand" /><Spinner tone="muted" />
          </div></Cell>
          <Cell label="on dark">
            <div className={`${styles.ground} ${styles.groundDark}`}>
              <Spinner tone="inverse" />
            </div>
          </Cell>
          <Cell label="in a button — the one case for decorative">
            <Button emphasis="secondary" iconStart={<Spinner size="sm" decorative />}>
              Checking availability
            </Button>
          </Cell>
        </div>
      </Section>

      <Section
        title="EmptyState"
        note={
          <>
            shadcn&apos;s Empty anatomy, taken as props rather than five
            sub-components, because every slot is authored content and a flat
            object maps onto a CMS model directly. The media slot takes an
            icon, an image or a looping video.
          </>
        }
      >
        <div className={styles.grid}>
          <EmptyState
            bordered
            icon={<Search />}
            title="No doctors match those filters"
            description="Try widening the speciality or clearing the location filter."
            action={<Button size="sm">Clear filters</Button>}
            secondaryAction={<Button size="sm" emphasis="tertiary">Browse all</Button>}
          />
          <EmptyState
            bordered
            size="sm"
            icon={<Inbox />}
            title="No reports yet"
            description="Reports appear here within 24 hours of your visit."
          />
          <div className={`${styles.ground} ${styles.groundDark}`}>
            <EmptyState
              surface="dark"
              icon={<MapPin />}
              title="No centres in this city"
              description="We're expanding. Try a nearby city."
              action={<Button size="sm" surface="dark">Change city</Button>}
            />
          </div>
        </div>
      </Section>

      <Section
        title="SectionHeader"
        note={
          <>
            It did not exist. Nine section stylesheets each declare their own
            eyebrow / title / subtitle trio, and{" "}
            <code>.section-eyebrow</code> is defined twice in globals.css with
            conflicting positioning. <code>eyebrowTone=&quot;muted&quot;</code>{" "}
            is the quieter grey you asked about — the existing eyebrow is red,
            all caps, with a red rule, which is a lot of emphasis for the word
            &quot;Specialities&quot;.
          </>
        }
      >
        <div className={styles.stack}>
          <SectionHeader
            eyebrow="Specialities" eyebrowRule
            title="Centres of Excellence"
            subtitle="Twelve specialities, each led by surgeons with decades of operative experience."
            action={<Button emphasis="tertiary" iconEnd={<ArrowRight />}>View all</Button>}
          />
          <SectionHeader
            eyebrow="Our network" eyebrowTone="muted" size="sm"
            title="Hospitals near you"
            subtitle="Quieter grey eyebrow, for context rather than announcement."
          />
          <SectionHeader
            align="center" eyebrow="Patient stories" eyebrowRule size="lg"
            title="Care that people come back for"
            subtitle="Centred, for a section that opens a page."
          />
          <div className={`${styles.ground} ${styles.groundMedia}`}>
            <SectionHeader
              surface="media" eyebrow="Emergency" eyebrowTone="emergency"
              title="Inside the Emergency Room"
              subtitle="On a photograph: the title picks up a shadow and the eyebrow goes white."
            />
          </div>
        </div>
      </Section>

      <Section
        title="StatStrip"
        note={
          <>
            Takes <code>amount</code> as a number, not <code>&quot;2.5L+&quot;</code>{" "}
            as a string. The existing stats store formatted text that
            RollingNumber then reverse-parses with a regex to animate — which
            is why the COE stat silently does not count up, and why it cannot
            be localised. <code>compact-in</code> renders lakh and crore;
            Intl has no compact notation for en-IN.
          </>
        }
      >
        <div className={styles.stack}>
          <StatStrip
            items={[
              { amount: 4800000, suffix: "+", label: "Patients treated" },
              { amount: 6500, suffix: "+", label: "Doctors & clinicians" },
              { amount: 21, label: "Hospitals" },
              { display: "24×7", label: "Emergency cover" },
            ]}
          />
          <StatStrip
            align="center" dividers columns={3} size="sm" format="compact"
            items={[
              { amount: 4800000, suffix: "+", label: "Patients treated", icon: <Heart /> },
              { amount: 6500, suffix: "+", label: "Clinicians", icon: <Stethoscope /> },
              { amount: 21, label: "Hospitals", icon: <MapPin /> },
            ]}
          />
          <div className={`${styles.ground} ${styles.groundDark}`}>
            <StatStrip
              surface="dark" columns={3}
              items={[
                { amount: 4800000, suffix: "+", label: "Patients treated" },
                { amount: 98, suffix: "%", label: "Would recommend" },
                { amount: 30, suffix: " yrs", label: "Of cardiac care" },
              ]}
            />
          </div>
        </div>
      </Section>

      <Section
        title="BentoGrid"
        note={
          <>
            Named Grid, not Trio: five bento layouts were independently built
            in this repo, so a fixed one-large-plus-two would be replaced the
            first time a section needed four. Layout lives entirely in CSS
            behind <code>data-layout</code> — a new arrangement is a{" "}
            <code>grid-template-areas</code> block and a name in the union.
            Cells place themselves by source order, so DOM order and tab order
            match.
          </>
        }
      >
        <div className={styles.stack}>
          {LAYOUTS.map((layout) => (
            <Cell key={layout} label={layout}>
              <BentoGrid layout={layout}>
                {Array.from({ length: layout === "duo" ? 2 : layout.startsWith("quad") ? 4 : 3 }, (_, i) => (
                  <BentoCell key={i} surface={i === 0 ? "brand" : "card"} interactive={i === 0}>
                    <div className={styles.bentoBody}>{i === 0 ? "feature" : `cell ${i + 1}`}</div>
                  </BentoCell>
                ))}
              </BentoGrid>
            </Cell>
          ))}
        </div>
      </Section>

      <Section
        title="VideoFeature"
        note={
          <>
            This is the &quot;Inside the Emergency Room&quot; block —
            confirmed: one large player, poster then iframe. Today it borrows
            its chrome from <code>DoctorOverviewCarousel.module.css</code>, a
            carousel stylesheet imported by a page with no carousel. The same
            pattern is also in DoctorProfileVideoCard, CsrHero and
            BlogArticleCard. The iframe mounts only on click — a YouTube embed
            is roughly a megabyte of third-party JS, and Escape closes it with
            focus returning to the play button.
          </>
        }
      >
        <VideoFeature
          source={{ kind: "youtube", id: "PXX79R0w6Cc" }}
          poster={{ src: "/emergency/er-video.webp", alt: "Inside the emergency room at Narayana Health" }}
          title="Inside the Emergency Room — Narayana Health"
          caption="Inside the Emergency Room"
        />
      </Section>

      <Section
        title="Toast"
        note={
          <>
            There is no toast system today — 46 scattered{" "}
            <code>role=&quot;status&quot;</code> regions. Two live regions are
            permanently mounted and empty, because a region inserted at the
            same time as its text often is not announced at all. Errors go to
            the assertive region and interrupt; the rest wait. Hovering the
            stack pauses the timers.
          </>
        }
      >
        <ToastDemo />
      </Section>
    </main>
  );
}

export default function ComponentsLab() {
  return (
    <ToastProvider>
      <Sheet />
    </ToastProvider>
  );
}
