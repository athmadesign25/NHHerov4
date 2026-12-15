# Final doctor booking flow — aditya_final2

`aditya_final2` is the persistent integration branch for the finished doctor
discovery and booking journey. It starts from `demo-no-tokens` at
`9b24346ec3cbcd06cb5fb73e40a1e1e5160048e0`, retaining the team's website updates.

## Final screens

| Screen | Published implementation |
| --- | --- |
| Doctor listing and Book Appointment entry | Design 21, V1 heading, Design A card expansion |
| Doctor profile | Design 2 |
| Slot selection | Shared appointment panel; desktop overlay and mobile bottom sheet |
| Member selection and new member | Latest Summary 5 flow |
| Booking summary | Summary 5, with ticket-style benefits, collapsible receipt and applied credit savings |
| Payment and recovery | Current shared payment, cancellation, retry and reservation states |
| Confirmation | Confirmation 8 |

These are the normal routes, including local development. Booking design
switchers and alternative design query overrides are removed. Existing links
with older design parameters still open the final journey. Search filters,
consultation mode, hospital, date and booking navigation continue to work.

Folders with historical design numbers may contain live shared components,
styles, data or state logic. They are not a list of selectable previews. Do not
delete them by name. Unrelated website sections retain the baseline behaviour.

This is the existing stakeholder demonstration flow. Demo sign-in/OTP,
appointment availability, benefits and the Razorpay-style payment simulation
remain demonstrations; this handoff does not introduce production payments.

For a deployed stakeholder demo, set `NH_BOOKING_PREVIEW_DRAFTS=true` to enable
the existing server-side mock draft/receipt API and refresh recovery. Local
development already enables it. This server-only setting does not expose design
switchers; there is no need to enable `NEXT_PUBLIC_DESIGN_PREVIEW` for this flow.
Mock draft storage is process-local and is not a production booking backend.

The final profile ships for directory doctors. The fictional master profile and its dummy booking entry are excluded. Profile test fixtures still exercise optional content.

## Page scrollbar

Aditya designed and optimized the shared right-edge page scrollbar. New pages inherit it from the root layout. See [Page scrollbar in the design system](../DESIGN-SYSTEM.md#page-scrollbar) for reuse guidance. The GitHub Actions push check carries the same reminder on branches that contain the workflow.

## Working and publishing

1. Continue design iteration in `NHHerov4_aditya4` on `aditya4_work`. Keep that
   workspace's previews for exploration.
2. Review and snapshot the finished source changes. Keep experimental controls
   separate from shared UI/behaviour changes when preparing commits.
3. Update the existing `aditya_final2` worktree. Apply only the new source delta
   since the previous published snapshot, resolving shared-file changes against
   this branch. Preserve its final-only route controllers.
4. Check the diff against `origin/aditya_final2`, run the booking tests, TypeScript,
   lint and production build, and inspect the flow on mobile and desktop.
5. Commit the reviewed update and push `aditya_final2` normally. Keep its history;
   do not recreate the branch, force-push, or replace the repository wholesale.
6. Record the source checkpoint and validation evidence for the next update.

The first source snapshot is
`b5e80ae97c898e5b14d60f57a44d54ea00adccfd`, based on source HEAD
`4e0e043eb7a7fe12ba77a094da717cc3722cb56a`. It is preserved locally at
`preserve/aditya4-final2-source-20261203`; this preservation branch is not a team
integration target. The initial source backup also contains a patch, changed-file
archive and SHA-256 manifest at `/private/tmp/nh-final2-source-20261203`.

Bring subsequent team baseline updates into `aditya_final2` through reviewed
merges when required. Shared-file conflicts need review rather than an automatic
choice of one entire file.

## For teammates

Merge this branch into your own working branch, or open a pull request from it
into the team's integration branch:

```sh
git fetch origin
git switch your-working-branch
git merge origin/aditya_final2
```

Commit or stash your own unfinished work before merging. For later updates,
repeat the fetch and merge; Git retains the shared history and brings in the
new commits.

## Validation commands

```sh
npm run lint
npx tsc --noEmit
node --test tests/*.test.mjs
node scripts/check-booking-health-boundaries.mjs
npm run build
```

The test suite uses `node:module.registerHooks`; run tests with Node 22.15+ or
Node 24. The application itself uses the repository's existing runtime and
dependencies. Report pre-existing full-repository lint failures separately
from failures introduced by a handoff.

Check normal and executive slots, unavailable dates, hospital/video mode,
ONE clinic identity, member selection, appointment changes, payment options,
payment recovery and confirmation. Verify that old preview query values cannot
switch designs, and check widths 320, 375, 768, 1024 and 1440.

## Initial handoff verification — 3 December 2026

- 458 automated tests passed; no failures or skipped tests.
- Production build and TypeScript passed; 112 static pages generated.
- Focused ESLint passed for all 56 changed JavaScript/TypeScript files.
- Design-token check passed against the baseline. The two new ONE brand tokens
  keep the supplied pink outline consistent across clinic badges.
- Booking/health module boundary check passed across 206 source files.
- Browser checks passed at 320, 375, 768, 1024 and 1440 pixels with no listing
  horizontal overflow. Old preview URLs still showed the final designs.
- Mobile executive-slot pricing, unavailable-date clearing, member selection,
  sticky horizontal payment buttons, appointment changes and demo payment
  cancellation were exercised successfully.
- Desktop profile booking, ONE clinic selection, summary, pay-at-hospital
  confirmation and confirmation refresh passed with the demo draft API enabled.
- Full repository lint reports 16 errors and 8 warnings in 17 files unchanged
  from the baseline, including reference scripts and speciality components.
  The original iteration workspace's files, Git status and diff were verified
  unchanged after the handoff work.

## Booking refinements handoff — 3 December 2026

This update includes the changes after `11778334`: shared hospital directions
and nearest-location badges, profile FAQ/help styling and page gutters, coupon
and sponsorship tickets, the updated payment receipt, consistent WEB/MWEB
surfaces, and explicit health-credit savings. The vertical divider between the
booking-summary columns has been removed. The final-only screen mapping above
is retained; no design switchers were added.

Source: the current `aditya4_work` working tree at source HEAD
`4e0e043eb7a7fe12ba77a094da717cc3722cb56a`. Its corresponding source-file SHA-256
manifest was saved locally at `/private/tmp/nh-final2-source-handoff-latest.json`.
Existing final-branch route controllers, clinical-library imports and team
baseline styling were preserved when applying the source changes.

Validation for this handoff:

- Production build and TypeScript passed.
- All 75 targeted availability, pricing, booking-flow, member-selection,
  navigation and payment-recovery tests passed.
- ESLint passed for all 23 changed JavaScript/TypeScript files.
- Booking/health module boundaries passed across 217 source files.
- Earlier DOM checks covered summary alignment, benefit states, coloured fills,
  keyboard disclosure and overflow at 320, 375, 639, 768, 1024 and 1440 pixels.
  No screenshot passes were performed, per the design-review preference.
- Full-repository lint still reports the existing 16 errors and 8 warnings in
  unrelated baseline files. None of those files is modified by this update.

## Booking handoff — 6 December 2026

Commit `46dfa87a` contains the booking updates since `2eeafd48`. The handoff
also incorporates the designers’ `demo-no-tokens` baseline at `6313d7d2`.
Designers on that exact baseline can fast-forward to this handoff.

The production build, TypeScript, all 494 automated tests and the booking
module boundary check passed on the combined tree. Repository-wide lint
reported 15 errors and 7 warnings in files outside the booking update. The
source-file checksum manifest for the next incremental handoff is stored
locally at `/private/tmp/nh-aditya-final2-source-20261206-manifest.json`.

## Profile and booking polish handoff — 6 December 2026

Source checkpoint: `dd9fa74ba3fcb5c566fe1d6e59039b5094883040` on
`aditya4_work`. Integrated into the existing final branch at `76d75292`,
preserving the final-only route controllers and other designers' shared pages.
The existing final checkout had unfinished edits and was left untouched; this
handoff was prepared in an isolated integration worktree.

- Profile Share sits immediately after the doctor's name. On hover-capable
  desktop devices it appears on hero hover or keyboard focus; on mobile and
  touch devices it stays visible. Revealing it does not move the name.
- Profile section tabs, mobile detail sheets, breadcrumbs, hero spacing and
  text actions include the latest approved refinements.
- Listing header fades, filters, booking summary benefits, payment outcomes
  and responsive action docks include the current source updates.
- Preview selectors remain removed. Summary 5 and Confirmation 8 remain the
  published booking screens.
- The shared action-label treatment lives in `components/ui/ActionLabel`;
  booking keeps its existing re-export so shared search stays independent.

Validation: all 501 automated tests passed, TypeScript and the production
build passed, and the module boundary check passed across 251 source files.
Changed JavaScript/TypeScript files passed ESLint. Screenshot-free browser
checks covered Share visibility, hover, keyboard focus, opening, overflow and
layout stability at 320, 375, 768, 1024 and 1440 pixels. Full-repository lint
still reports the same 15 errors and 7 warnings in unrelated baseline files.

## Profile detail follow-up — 6 December 2026

Source checkpoint: `acdcf0b1`. The shared listing/profile Share component now
sets its menu typography explicitly, so the profile heading cannot alter it.
Mobile specialties use two lines before disclosure, with compact read-only
rows and the existing shared detail sheet. Desktop Hospital/Clinic labels
use 14px text and retain equal widths.

The comprehensive fictional fixture is now Dr. Aditya Verma at
`/doctors/master-profile`. This explicitly requested design-review page remains
noindex and non-bookable; it does not re-enable design switchers or add a
fictional clinician to the directory.

Validation: 37 profile tests, TypeScript, targeted ESLint, module boundaries
and the production build passed. Screenshot-free browser checks covered
320, 375, 768, 1024 and 1440 pixels, including the two-line overflow threshold,
mobile disclosure, Share typography and all sample-profile sections.

## Master-profile testing and audit — 6 December 2026

Source checkpoint: `422385d2`. The fictional-sample notice and Detailed profile
link now follow all profile content. The hero's Book appointment button opens
the shared slot dialog or mobile sheet with local sample dates, locations and
slots. Completing the demo shows a confirmation message; it does not persist
a booking or submit an appointment. The master route remains noindex and is
not added to the doctor directory. Preview switchers remain removed.

Validation: production build, TypeScript, all 501 tests, changed-file ESLint
and module boundaries passed. Screenshot-free checks at 320, 375, 768, 1024
and 1440px covered footer placement, slot selection, demo completion, overflow,
focus return and absence of API writes.

The profile code audit also identified these existing issues for follow-up:

- Hero experience comes from listing-card data instead of the profile's
  captured experience. Dr. Arunkumar Ullegaddi shows 32+ years in the hero
  while the captured profile and generated FAQ say 10 years.
- Languages depend on the incoming listing filter. A direct visit can hide
  supplied languages, including Dr. Aditya H Kumar's four languages.
- Desktop FAQ headings use 24px/700 while adjacent chapter headings use
  20px/600; the heavier FAQ weight also remains on mobile.
- The enquiry phone field suppresses its focus outline while the name field
  receives a white outline. Its wrapper sets outline colour without a style,
  leaving only a weaker border change.

These audit findings are separate from the requested fixture changes and have
not been silently redesigned in this handoff.

## Approved handoff for 7 December 2026

The published journey uses the screen selections listed above. This update includes the revised doctor-card action, profile typography and desktop booking bar, shared slot and edit-slot footer, and the latest Summary 5 and Confirmation 8 payment behavior. The fictional review page and its booking demo have been removed. The component tests exercise optional profile fields using data under `tests/fixtures`.

The production build and all 501 tests passed. In local production-mode Chrome checks, a 375px doctor-card booking and a 1440px doctor-profile booking each reached member selection, slot selection, Edit slot, and a confirmed pay-at-hospital outcome. The normal and edit-slot buttons matched at both widths.

## Merging booking motion into a designer branch

Merge the complete `origin/aditya_final2` commit into the receiving branch. Both doctor-card and profile booking actions enter `ExpandingDoctorBooking`. Desktop uses `AppointmentSlotDialog` and `useCardDialogMotion` for the source-to-dialog transition. Mobile uses `MobileAppointmentSheet` for vertical entrance and exit. Keep the shared components, their CSS modules, the motion tokens in `src/lib/motion.ts`, and their reduced-motion handling together when resolving conflicts.

After merging, open booking from a scrolled listing and a profile. Check member selection, speciality and hospital selection, slot selection, Edit slot, payment and the booking outcome. On desktop, check that the dialog opens from the trigger and returns focus on dismissal. On mobile, check that sheets enter vertically and the page underneath stays still. Repeat with reduced motion enabled.
