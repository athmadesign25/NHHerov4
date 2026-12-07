import type { ReactNode } from "react";
import { buttonGroups } from "./ButtonExamples";

/**
 * How sure the merge is, judged from the measured specs:
 * identical — geometry already matches; merging changes nothing visible.
 * near — geometry differs by a few px; one value wins.
 * call — the members look related but differ in shape or role; needs a design decision.
 */
export type Confidence = "identical" | "near" | "call";

/**
 * merged — decided and done in code; the samples below are the merged result.
 * shared — already one component; nothing to change.
 * deferred — parked by decision.
 * open — still needs a call.
 */
export type Status = "merged" | "shared" | "deferred" | "open";

export interface Member {
  name: string;
  source: string;
  surface: string;
  control: ReactNode;
  /** The props this sample takes on the merged component. */
  props: string;
}

export interface Proposal {
  id: string;
  title: string;
  target: string;
  confidence: Confidence;
  status: Status;
  /** The decision as given, shown on merged, shared and deferred groups. */
  decision?: string;
  why: string;
  changes: string[];
  members: Member[];
}

export interface Distinct {
  name: string;
  source: string;
  surface: string;
  control: ReactNode;
  reason: string;
}

const examples = new Map(buttonGroups.flatMap(group => group.examples).map(example => [example.name, example]));

function sample(name: string) {
  const example = examples.get(name);
  if (!example) throw new Error(`Button audit: no inventory sample named "${name}"`);
  return { name, source: example.source, surface: example.surface ?? "light", control: example.control };
}

const member = (name: string, props: string): Member => ({ ...sample(name), props });
const distinct = (name: string, reason: string): Distinct => ({ ...sample(name), reason });

const BASE = "SectionButton.module.css";

export const proposals: Proposal[] = [
  {
    id: "action-lg",
    title: "Hero and section CTAs (lg, 52px)",
    target: `${BASE} · lg`,
    confidence: "near",
    status: "merged",
    decision: "Merge as size variants. White outlined becomes glass. Glass (on dark) and light outlined (on light) are one secondary, with or without a trailing icon.",
    why: "DetailHeroLink, every ListingHeroSection CTA and SectionButton now share one base. Colour is the only difference left, and it is the variant.",
    changes: [
      "Radius 8 → 10 (--radius-md), heroes 50 → 52px",
      "White outlined hero → glass secondary (variant dark)",
      "One secondary: button on light, dark on dark",
      "One emergency red: --red-emergency-dark at rest, --red-emergency on hover (white text passes AA)",
    ],
    members: [
      member("Light outlined section CTA", "button (secondary · on light)"),
      member("Glass secondary hero", "dark (secondary · on dark)"),
      member("White outlined hero", "dark (was outline)"),
      member("Dark outlined section CTA", "dark"),
      member("Blue filled hero", "primary"),
      member("White filled detail hero", "white"),
      member("Red emergency hero", "emergency"),
      member("Emergency call CTA", "emergency + icon"),
    ],
  },
  {
    id: "action-md",
    title: "Booking, card and emergency-page actions (md, 48px)",
    target: `${BASE} · md`,
    confidence: "identical",
    status: "merged",
    decision: "Merge. Hospital card primary is the glass secondary without an icon.",
    why: "Booking submit and Next available slot already matched. The rest now take the same padding, radius and weight.",
    changes: [
      "Booking outcome / Add to calendar: weight 500 → 600",
      "Emergency booking: padding 20 → 24",
      "Hospital card primary → glass secondary (dark), radius 6 → 10",
    ],
    members: [
      member("Booking submit", "primary md"),
      member("Next available slot", "primary md"),
      member("Emergency hospital booking", "primary md"),
      member("Booking secondary", "button md"),
      member("Booking outcome pair", "button md / primary md"),
      member("Add to calendar", "button md + icon"),
      member("Hospital card primary", "dark md (glass, no icon)"),
    ],
  },
  {
    id: "action-sm",
    title: "Compact actions in nav, cards and the mobile dock (sm, 44px)",
    target: `${BASE} · sm`,
    confidence: "near",
    status: "merged",
    decision: "A size variation of the same button. Desktop emergency is the emergency CTA with its own icon.",
    why: "The same shapes at a smaller size. The nav keeps its 40px rhythm through .siteNav; everywhere else sm is 44px, which also meets the touch-target rule.",
    changes: [
      "Career and photo-card buttons: 38 → 44px",
      "Radius 6 / 8 → 10",
      "Desktop emergency: same emergency variant as the CTA, nav height",
    ],
    members: [
      member("Desktop login", "primary (nav 40)"),
      member("Desktop support", "button (nav 40)"),
      member("Desktop emergency", "emergency (nav 40) + icon"),
      member("Career card pair", "primary sm / button sm"),
      member("White single card action", "white sm"),
      member("Glass card secondary", "dark sm"),
      member("Mobile clinical actions", "primary sm"),
    ],
  },
  {
    id: "pill-shape",
    title: "No pills: Button and the sign-in buttons",
    target: `Button → ${BASE}`,
    confidence: "call",
    status: "merged",
    decision: "Rectangular rounded. No pill-shaped buttons.",
    why: "Button is now a thin wrapper over the shared base, so every Button variant is the same rounded rectangle as the CTAs.",
    changes: [
      "Button radius pill → 10; secondary and outline → the light secondary",
      "Sign-in primary / alternate: pill → 10, md, full width",
      "Quick search option: pill → 10",
    ],
    members: [
      member("Full width", "primary fullWidth"),
      member("Authentication submit", "primary md fullWidth"),
      member("Authentication alternate", "button md fullWidth"),
      member("Secondary fill", "button"),
      member("Blue outline", "button"),
      member("Emergency fill", "emergency"),
      member("Quick search option", "radius 10 (was pill)"),
    ],
  },
  {
    id: "floating-tiles",
    title: "Right-side floating tiles",
    target: "ClinicalFloatingSideActions · tile (icon + label)",
    confidence: "identical",
    status: "shared",
    decision: "Secondary and Pulse are the same tile with a different icon and label.",
    why: "All four tiles are already one component (floatingBoxItem). Only the icon, label and icon tone change.",
    changes: ["No code change. Icon tone is the only variant: primary blue, neutral, emergency red"],
    members: [
      member("Right-side secondary", "icon + label"),
      member("Right-side Pulse", "icon + label"),
      member("Right-side primary", "icon + label · tone primary"),
      member("Right-side emergency", "icon + label · tone emergency"),
    ],
  },
  {
    id: "text-action",
    title: "Text actions with a tracked underline",
    target: "<SectionLink size surface chevron>",
    confidence: "near",
    status: "open",
    why: "Same 600-weight blue or white text with an underline. Only the type size (14 vs 16) and hit area differ.",
    changes: [
      "Add size=\"sm\" (14px) next to the default 16px",
      "Mega menu action (32px) and Reset (33px) grow to 44px hit areas",
      "Listing hero 'Underlined' CTA becomes SectionLink surface=\"media\"",
    ],
    members: [
      member("Section link on light", "size=\"md\""),
      member("Section link on dark", "size=\"md\" surface=\"dark\""),
      member("Section link on media", "size=\"md\" surface=\"media\""),
      member("Underlined hero", "size=\"md\" surface=\"media\""),
      member("Underline only", "size=\"sm\" chevron={false}"),
      member("Disclosure", "size=\"sm\" as=\"summary\""),
      member("Mega menu action", "size=\"sm\" chevron={false}"),
      member("Filter sheet actions", "size=\"sm\" tone=\"neutral\""),
    ],
  },
  {
    id: "icon-button",
    title: "Icon-only buttons",
    target: "<IconButton shape tone size>",
    confidence: "near",
    status: "open",
    why: "RailScrollButton and SheetCloseButton already measure the same. The others vary only in shape (circle or square), tone and size.",
    changes: [
      "Share: 34 → 44 (below the touch target today)",
      "Emergency hospital call: 42×48 → 48×48 square",
      "Hospital call radius 6 and filter trigger radius 10 → one square radius",
    ],
    members: [
      member("Compact rail arrows", "shape=\"circle\" tone=\"plain\""),
      member("Sheet and dialog close", "shape=\"circle\" tone=\"plain\""),
      member("Mobile menu trigger", "shape=\"circle\" tone=\"plain\""),
      member("Patient story controls", "shape=\"circle\" tone=\"scrim\""),
      member("Share shortcut", "shape=\"circle\" tone=\"surface\""),
      member("Filter drawer trigger", "shape=\"square\" tone=\"surface\""),
      member("Mobile emergency actions", "shape=\"square\" tone=\"surface\""),
      member("Hospital card call", "shape=\"square\" tone=\"glass\" size=\"md\""),
      member("Emergency hospital call", "shape=\"square\" tone=\"glass\" size=\"md\""),
    ],
  },
  {
    id: "hero-glass",
    title: "Glass pills inside the hero search",
    target: "<HeroPill size>",
    confidence: "identical",
    status: "open",
    why: "The composer pills and the location pill differ only in border alpha (0.16 vs 0.12). The mobile hero action is the same glass at 44px.",
    changes: [
      "One border alpha (0.12 or 0.16)",
      "Mobile hero action becomes size=\"lg\" (44px, radius 10)",
    ],
    members: [
      member("Hero composer pills", "size=\"md\""),
      member("Location selector pill", "size=\"md\" trailing chevron"),
      member("Mobile hero actions", "size=\"lg\""),
    ],
  },
  {
    id: "chip",
    title: "Filter and selection chips",
    target: "<Chip size pressed removable surface>",
    confidence: "near",
    status: "deferred",
    decision: "Left for later.",
    why: "All are pill toggles carrying aria-pressed. The doctor and applied-filter chips measure the same. The library chip is smaller (34px, 12px type).",
    changes: [
      "Clinical filter chip: 34 → 44 or keep as size=\"sm\"; 12/600 → 14/500",
      "Both already press to accent red; the library chip gets there through raw rgba fallbacks, so move it onto the --red-* tokens",
    ],
    members: [
      member("Doctor filter and selected slot", "size=\"md\""),
      member("Applied filter", "size=\"md\" removable"),
      member("Clinical filter chips", "size=\"sm\" pressed"),
    ],
  },
];

/** Shown alongside the proposals so nothing distinct is lost in a merge. */
export const keepDistinct: Distinct[] = [
  distinct("Landing island", "Scroll-driven glass morph from the hero composer. Its geometry is computed in JS."),
  distinct("Island preview · inline", "Variant of the island under review on /island-actions-preview."),
  distinct("Video play", "76px media affordance centred on video. Not a button in the CTA sense."),
  distinct("Pulse composer controls", "28px controls inside the composer, with a recording state."),
  distinct("Appointment dates", "Two-line date cell with available, selected and unavailable states."),
  distinct("Underlined page tabs", "Tab semantics (role=tab, aria-selected), not a button."),
  distinct("Segmented sign-in method", "Segmented control: a single choice between two modes."),
  distinct("Signed-in account trigger", "Menu trigger with a disclosure chevron and account state."),
  distinct("Directions pill", "Informational distance badge that doubles as a link."),
  distinct("Top arrows and dots", "Pagination dots are a separate control from the arrows (CarouselPagination)."),
];
