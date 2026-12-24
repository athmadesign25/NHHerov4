# Book Appointment handoff — 24 December 2026

Entry point: `/book-an-appointment?location=Bangalore`.

## Approved presentation

- Doctor listing: Design 21, V1 with Design A booking entry.
- Filters: a single Specialities category with JSON-backed COE → Specialty → Subspecialty checkboxes. No separate Expertise filter or L4.
- Desktop slots: Side by side (design-workspace Slot preview 2), retaining the Portrait panel's gentle member-to-slot reveal, shared opening/closing motion and hospital-selection tip.
- Mobile slots: Compact mobile (design-workspace Slot preview 5).
- Profile 3, Summary 5 and Confirmation 8 remain the approved defaults already present on this branch.
- Design comparison controls remain in the design workspace; this handoff presents the approved journey directly.

## Presentation journey

1. Search by doctor, specialty or hospital; select a city and refine the Specialty hierarchy.
2. Open a doctor profile or Book appointment from a card.
3. Choose consultation mode, specialty where applicable, hospital, date and time.
4. Sign in with the existing demo OTP flow and select, add or link a member.
5. Review the summary, edit the slot and apply eligible coupons, sponsorship or health credits.
6. Use the simulated online payment or pay-at-hospital option supported by the doctor.
7. Review the appointment ticket and payment-recovery outcomes.

For a deployed stakeholder demo, set `NH_BOOKING_PREVIEW_DRAFTS=true` on the preview deployment. This enables the existing in-memory booking-draft API. It does not turn on design switchers. Keep the established demo authentication and payment limitations; this is not a production patient booking service.

## Specialty data

Source: the supplied `nh-specialties.json`. Selection cascades through L1–L3, supports partial selection and OR matching, and keeps expansion independent. Options reflect eligible doctors and the current location/hospital context. Doctor IDs are counted once. Existing source aliases are respected.

The directory contains some flat clinical labels, rather than complete branch/hospital assignments. Matching preserves known practice mappings and supplied labels; it does not invent missing subspecialty affiliations.

## Validation

- Production build and TypeScript passed.
- 75 focused filter, doctor navigation, booking and payment-recovery tests passed.
- Changed-file ESLint and diff whitespace checks passed.
- Desktop slot selection and the 375px compact mobile sheet were inspected in Chrome; the hospital-selection tip was observed.
- Appointment and unchanged Health Checkup entry points returned HTTP 200.
- Full repository lint reports 15 inherited errors and four warnings in files unchanged from the handoff base.

Source design commit: `13aa352ef7fe46d156f3c5f222b7aacf411f260f`, plus the approved local changes. The handoff commit records a scoped patch fingerprint in `NH-Scope`.

Health Checkup edits, other design experiments and the design branch itself are excluded from this publication.
