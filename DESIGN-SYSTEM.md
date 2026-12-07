# Design system — how to work with it

For developers and designers building new pages on this codebase.
If you are adding a Specialities page, a booking step, or anything else
new, read this first. It takes five minutes and will save you a review.

---

## The one rule

**Never write a raw value in a component.** No hex, no `rgba()`, no `16px`,
no `0.3s`, no `cubic-bezier(...)`.

Reach for a token, in this order:

1. **A semantic token** — `--color-text-secondary`, `--color-border`,
   `--color-surface`. Says what it is *for*. Prefer these.
2. **A primitive** — `--slate-500`, `--blue-brand`, `--font-size-sm`. Says
   what it *is*. Use when no semantic token fits.
3. **Nothing else.** If neither fits, see "Adding a token" below — but read
   "When not to add one" first, because usually one does fit.

Why it matters: the brand blue was wrong in the CSS for months (`#034EA2`
instead of the `#034EA1` in our actual logo artwork). Fixing it touched 143
places. Had those been literals, it would still be wrong.

---

## What exists

Open **`/ds-lab`** in the running app. It lists every token with its real
value, rendered. It reads them from the stylesheet at runtime, so it cannot
be out of date.

Short version:

| Group | Tokens | Notes |
|---|---|---|
| Colour | ~62 | Slate ramp 50–900, brand blue, emergency red, accents |
| Alpha | 20 steps | `rgba(var(--white-rgb), 0.08)` — compose, don't hardcode |
| Type | 12 sizes, 6 leading | `--font-size-*`, `--leading-*` |
| Spacing | `--sp-1`…`--sp-16` | 8px scale |
| Radius | 5 | `--radius-sm` … `--radius-full` |
| Elevation | 5 + focus + inset | `--elevation-1` … `--elevation-5` |
| Motion | 8 durations, 3 easings | `--duration-*`, `--ease-*` |

---

## Page scrollbar

Aditya designed and optimized the shared **right-edge page scrollbar** for the NH website. The root layout mounts [PageScrollbar](src/components/ui/PageScrollbar.tsx) once. Let the document scroll on new pages to inherit it automatically. Its [CSS module](src/components/ui/PageScrollbar.module.css) owns the thumb, idle fade and reduced-motion treatment. Touch devices and high-contrast settings use the platform scrollbar. Dialogs and independently scrolling panels manage their own scrolling.

## Patterns you will need

### Colour at an opacity

Do **not** write `rgba(255, 255, 255, 0.08)`. Compose from the channel var:

```css
background: rgba(var(--white-rgb), 0.08);
border-color: rgba(var(--blue-brand-rgb), 0.2);
```

Alphas come from the scale: `0.03 0.05 0.08 0.1 0.12 0.16 0.2 0.25 0.3 0.35
0.4 0.5 0.6 0.7 0.8 0.85 0.9 0.95`. Snap to the nearest — do not invent
`0.07`.

### Shadows

Use the elevation ramp. For a **brand-coloured** shadow, retint it rather
than writing a coloured shadow by hand:

```css
.bookButton {
  --shadow-rgb: var(--red-emergency-rgb);
  box-shadow: var(--elevation-1);
}
.bookButton:hover {
  box-shadow: var(--elevation-2);   /* hover steps the ramp */
}
```

Hover should **step the ramp**, not brighten a glow.

### Type

Use `var(--font-family)` for UI text. Helvetica Neue is the first choice, followed by Helvetica, Arial and the self-hosted Inter fallback. Keep the existing size, weight and leading tokens when changing a family.

Size and leading travel together. Pick the leading for the size:

```css
.cardTitle { font-size: var(--font-size-xl);  line-height: var(--leading-snug); }
.cardBody  { font-size: var(--font-size-sm);  line-height: var(--leading-body); }
```

Rough guide: under 20px → `normal`/`body`/`relaxed`; 20–30px → `snug`;
30px+ → `tight`.

### Section spacing

Every major section uses one of three steps for its vertical padding. Pick
one — do not invent a fourth number.

```css
.specialitySection { padding: var(--section-y) 0; }
```

| Token | Desktop | Use for |
|---|---|---|
| `--section-y-lg` | 160px | A section that should feel like a moment — hero-adjacent, full-bleed feature |
| `--section-y` | 120px | **The default.** Reach for this unless there is a reason not to |
| `--section-y-sm` | 60px | Dense or secondary bands — a stats strip, related links, a compact CTA |

They step down together at 1024px and 768px, so the relationship between
them holds at every width. You do not need to write a media query for it.

For spacing *inside* a section — between cards, rows, labels — use the
`--space-*` ramp instead.

### Page headings and supporting copy

Doctor listing, booking summary and payment outcomes use `--space-8` between
the heading and its supporting copy on desktop and mobile, including when a
heading wraps. Subtext uses `--leading-body`. Apply the gap once: either a
container gap or a paragraph margin, never both. Keep spacing below the whole
heading group separate from this internal gap.

### Booking and health-checkup action docks

Use `--booking-dock-max-width` (896px) and `--booking-dock-gutter`
(16px each side) for booking, payment, outcome and cart FABs.
A viewport-anchored dock uses `width: var(--booking-dock-width)` and
`margin-inline: auto`. Expanded and collapsed states keep the same width.
If an outer wrapper already supplies the gutters, its inner surface uses
only `max-width: var(--booking-dock-max-width)` to avoid double insets.
Collapsed docks keep these dimensions at mobile breakpoints. Below 640px,
the expanded appointment selector is a full-width bottom sheet, with rounded
top corners and safe-area padding inside its fixed action footer. Tablet and
desktop retain the expanded dock. This rule excludes small call-support and
design-preview controls.

### Desktop booking dialogs and popovers

Use `BookingOverlay.module.css` for the outer panel. Centered dialogs compose
`modal` for the booking glass. Anchored menus compose `popover` for an opaque
white surface. Both use `--booking-panel-radius` (20px) and `--booking-panel-stroke`
(the 1px neutral border from Choose cities). These tokens live beside the
popover fill, dialog gradient and blur in `globals.css`.
Reduced transparency uses an opaque surface. The payment gateway keeps its
branded fill, and mobile bottom sheets keep their own surface and corner rules.

Booking titles use `--booking-heading-weight` (600). Use
`--booking-sheet-heading-size` (16px) for mobile sheets,
`--booking-modal-heading-size` (18px) for desktop modals and
`--booking-popover-heading-size` (14px) for titled desktop popovers.
The doctor’s name in slot selection keeps its 16px identity style.

### Booking identity and detail icons

The active booking journey uses `features/booking/shared/BookingAvatar` for
both doctors and members. Standard portraits are 48px at every step (slot
selection, member selection, summary, payment recovery and confirmation).
Member photos, initials and doctor headshots use the same circular crop
(`--booking-avatar-radius`), including when an image fails to load.
Navigation uses the same shape at its own responsive sizes.
The slot-selection header uses a 48px doctor portrait with 10px corners on web and mobile.
Doctor crops are shared by the component, so screens must not override them.
The member handoff animation uses this same component and standard size.

Appointment metadata uses the `standard` class in shared `design20/BookingDetailIcon.module.css`:
48px circles using `--booking-row-icon-radius`, 20px outline glyphs, and the
neutral `--color-booking-row-icon-bg` fill. Add and link member actions use a dashed outline around the icon with a transparent interior.
Benefit and payment artwork sits directly on its card. To update the row tiles across web and
mobile, run `npm run booking:tile-color -- "#E2E8F0"` with the desired hex.
Summary, recovery and confirmation must not
retint these ordinary metadata icons by status. Use 48px identity columns
with 12px text gaps so photos and icon containers have equal visual size.
Status messages retain their semantic colours. Benefit artwork and sponsor
logos retain their established designs. Discovery-card and profile-hero
photography remains full bleed rather than using the compact avatar rules.

Booking action buttons use `--radius-md` (10px). On mobile, use
`--booking-mobile-cta-height` (44px) as their minimum height so enlarged
text can wrap. The slot sheet opened from a listing card matches that card’s
booking button width. Keep photo tiles and content containers on their own radius tokens.

### Distance and directions links

Use `components/ui/DirectionsPill` for hospital and clinic distances across
doctor booking and Health Checkups. To retune the palette sitewide, edit
`--color-distance-pill-bg`, `--color-distance-pill-interactive-bg`, and
`--color-distance-pill-text` together in `src/app/globals.css`. The interactive
fill is shared by pointer hover and press. Touch uses it only during a press.

### Booking selection rows

Patient, hospital/clinic, location and country choices keep the same
neutral row surface when selected. A selected circular indicator uses a white tick
(`--color-text-inverse`) on a solid NH-red fill (`--color-selection-indicator-bg`). Never rely on a row tint alone. Keep normal
text colours and a separate visible keyboard-focus outline. Row hover feedback
is limited to desktop fine pointers; touch uses brief pressed feedback. This
pattern covers menu and bottom-sheet rows, not tabs or date/time pills.
In lists with a leading avatar or icon, align the 1px row separator with the
first letter of the label and the trailing content inset. Use the full header
width for the separator beneath a sheet or popover heading.
Use `features/booking/shared/BookingRow.module.css` for member and hospital
choices. Rows include `--booking-choice-inset` (8px) on either side of their
content so hover, press and keyboard focus frame both the avatar and the trailing
control. The list supplies the rest of the gutter. Hospital options, member options
and add/link actions share 12px above and below on desktop (72px minimum)
and 10px above and below on mobile (68px minimum). Rows grow for wrapped text. Use `--booking-row-visual`,
`--booking-row-gap`, and `--booking-row-copy-gap` for the 48px leading visual,
12px leading gap, and 4px between the 16px label and 14px supporting line.
Hospital names use a smaller 14px label (`--booking-hospital-name-size`) in
selection lists to accommodate long facility names. In booking summary and outcomes,
hospital names share the 16px semibold style used for patient names, doctor names and slot times.
In Choose hospital, leave 8px below the hospital details before the availability pills.
These pills and the mobile doctor-card pills use 12px medium text on a 16px line,
4px vertical and 8px horizontal padding, and a 16px icon with a 4px text gap.
Use an 8px gap between doctor-card times on mobile and desktop.
Hospital pickers use an 8px gap. Both wrap each time as a unit. Desktop doctor cards use unfilled
13px labels on a 20px line.
Benefit descriptions use the same 14px regular secondary text as gender and age. Applied savings in summary benefit rows use 14px medium text with a 20px line height and the applied-benefit green.
Read-only appointment details share the leading column and use 24px web or
20px mobile between rows. Keep the directions link independently operable
with at least a 48px touch target and its compact visible pill.
On doctor cards, two availability labels share the row and stack when their
text needs more space. A single label keeps its natural width.

Use `components/ui/SelectionTick` for selection checkmarks on web and mobile.
The white mark is 14px with a fixed 2px stroke. Multi-select filters use an
18px square (`--selection-checkbox-size`). Hospital and member pickers use a
20px circle (`--selection-circle-size`), including the navigation member menu.
Show the complete white mark as soon as the choice is selected. It settles to full size over 100ms, with an instant change for reduced motion.
Single-choice filters with native radios keep their dot.

### Motion

```css
transition: opacity var(--duration-base) var(--ease-out);
```

Duration scales with distance travelled: small/local is fast, large/entrance
is slow.

---

## Traps specific to this codebase

These have each caused a real bug here. Please read them.

**1. Framer Motion cannot read CSS variables.** It interpolates values
numerically in JS, so `var(--duration-base)` arrives as an uninterpolatable
string and the animation breaks. Import from `src/lib/motion.ts` instead:

```ts
import { duration, ease } from "@/lib/motion";
<motion.div transition={{ duration: duration.base, ease: ease.out }} />
```

The CSS tokens and that file hold the same values. Change one, change both.

**2. The `*` rule in `globals.css` that defines `--elevation-*` is
load-bearing.** Do not "tidy" it onto `:root`. A custom property substitutes
its own `var()` references on the element where it is *declared* — on
`:root`, the elevation tokens would bake in the default shadow colour and
every per-component retint would silently stop working. Nothing would error;
the shadows would just all go navy.

**3. `var()` does not work everywhere.** It resolves in CSS only. It will
**not** work in:
- WebGL shader props (`NeatGradient`, `LiquidMetalEdge` `colorBack`/`colorTint`)
- SVG presentation attributes (`stroke="..."`, `stopColor="..."`)
- Framer `animate` / `initial` / `whileHover` props

In those places a literal is correct. Leave them.

**4. Inline `style={{ }}` is fine for tokens**, since it is plain CSS:
`style={{ color: "var(--color-text-secondary)" }}`.

**5. `src/features/pulse-ai/` is outside the system** by decision. Do not
use it as a reference for how to write styles.

---

## Adding a token

### When not to add one

Most of the time you do not need one. Before adding, check:

- Is there a token within ~2px / one shade? **Use it.** Visual drift starts
  as "just slightly different".
- Is it used once? **Not a token.** A one-off belongs in the component.
- Is it a brand effect rather than a system value — a glow, a gradient, a
  bespoke animation? **Not a token.** Keep it local.

A token earns its place when it is used in **three or more places** across
**two or more components**.

### When to add one

Add it if it is a genuine new *role* the system has no answer for. Likely
candidates right now (see "Known gaps"):

- a disabled state colour
- a focus colour that works on dark surfaces

### How

1. Add it to `globals.css` in the right block — primitive or semantic.
2. Name it for **purpose** if semantic (`--color-border-strong`), for
   **value** if primitive (`--slate-350`).
3. If it will be used at an opacity, add the channel form too:
   `--x-rgb: 1, 2, 3;` and `--x: rgb(var(--x-rgb));`
4. Comment *why*, not what. The value is visible; the reasoning is not.
5. Check `/ds-lab` — it should appear automatically.

---

## Known gaps (as of this branch)

Things the system does **not** answer yet. If you hit one, raise it rather
than inventing a local fix:

| Gap | Impact |
|---|---|
| **No disabled token** | Every disabled control is a local opacity fudge |
| **No on-dark focus colour** | The focus ring is invisible on dark sections |
| **Spacing mostly literal** | ~700 literal `gap`/`padding` values; the 8px scale is barely adopted |
| **No components** | Buttons, inputs, cards are bespoke per file. 156 button class names exist |
| **~61 shadows still literal** | Mostly Pulse AI identity effects |
| **Undefined font vars** | `--font-sans` and `--font-inter` are referenced ~103 times but never defined; they work only via fallback |
| **Weights 450 / 550** | Used but not loaded from Google Fonts, so the browser approximates them |

---

## The checker

```bash
npm run check:tokens          # just what your branch changed, vs main
npm run check:tokens:all      # the whole of src/, every finding
```

It reads the tokens out of `globals.css`, finds raw values in your CSS and
tells you which token to use. It never rewrites anything. What it reports:

| | meaning | effect |
|---|---|---|
| **exact** | the literal IS a token's value, spelled out | **fails** — there is no argument for this |
| **close** | within ΔRGB 10, 1px, or 15% of a token | warns, names the token |
| **no match** | nothing in the system is near it | listed only, so a reviewer sees it |
| **no channel** | matches a token, but used at opacity and that token has no `-rgb` | listed — nothing to change in your file |
| **new token** | a `--name` that is not on main | listed, with a nudge to say why in the PR |

The last two matter. `rgba(var(--pink-500), 0.2)` does not work, because
`--pink-500` is a hex rather than a channel — so the checker will not tell
you to do something impossible. And adding a token is allowed; adding one
without anyone noticing is what this prevents.

If a value genuinely cannot be a token, say so on the line:

```css
color: #8b5cf6; /* token-ok: Pulse AI accent spectrum */
```

Use that sparingly and always with a reason. Shader props, SVG presentation
attributes and Framer `animate` props are the honest cases — none of them
resolve `var()`.

---

## Before you open a PR

- [ ] `npm run check:tokens` passes
- [ ] No raw hex, `rgba()`, px font sizes or durations in your CSS
- [ ] Size and leading set together
- [ ] Hover steps the elevation ramp
- [ ] Checked at 375 / 768 / 1024 / 1440
- [ ] No horizontal scroll at 375
- [ ] Focus visible on every interactive element, on light **and** dark
- [ ] Any new token appears correctly in `/ds-lab`, and the PR says why it exists

---

## Questions

If a value does not fit the system, that is useful information — it usually
means the system has a gap. Raise it rather than working around it quietly,
because a workaround copied three times becomes the next thing someone has
to clean up.
