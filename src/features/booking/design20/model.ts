import type { AppointmentSelection, PaymentChoice, PreviewReceipt } from "../design7/model";
import { getOrCreateHold, holdIsActive, sameSelection } from "../design7/model";
import type { BookingDoctorSummary } from "../types";
import { appointmentDates, DESIGN16_BOOKING_DAYS } from "../appointmentTime";
import { getDesign3BookingSlots, isDesign3BookingSlotAvailable } from "../design3Availability";
import { confirmDesign15, failureHoldExpired, parseDesign15Draft, patientErrors, patientForIdentity, type Design15Draft, type Design15Step } from "../design15/model";
import { bookingSpecialties, hasBookablePractice, resolvePractice, specialtyPractices } from "./specialtyPractices";
import type { BookingMemberSelection } from "./memberSelection";
import { isNewPatientDemoIdentity, type AuthIdentity } from "../design15/auth";
import { design17Patients } from "../design17/patients";
import { design17ListingReturnTo } from "@/features/search/design17Navigation";
import { getAppointmentFee } from "../executiveSlots";
import { closestPreviewHospital } from "@/features/search/design16HospitalPreview";
import { matchesDirectorySpecialty, design20VisitPaymentMethods, getDesign20DirectoryDoctor, getDesign20ProfileDoctor } from "@/features/search/design20Directory";
import { doctorProfilePath } from "@/features/search/doctorProfileUrl";
import { defaultSponsorshipForPatient, design20Pricing, isSponsorshipId, type SponsorshipId } from "./pricing";

export type Design20Phase = "slots" | "auth" | "member" | "booking-member" | "change-member";
export interface Design20Draft extends Design15Draft {
  /** undefined: legacy/unselected; null: explicitly no benefit. */
  sponsorshipId?: SponsorshipId | null;
  /** Immutable fee snapshot for a confirmed receipt. */
  registrationFeeIncluded?: boolean;
  /** An account-level preference, independent of the selected member. */
  useHealthCredits?: boolean;
  paymentRecovery?: "cancelled" | "failed";
  /** The appointment is confirmed; only its optional online payment is outstanding. */
  confirmedPaymentPending?: "cancelled" | "failed";
  confirmedRetryUntil?: number;
  reservationSkipped?: boolean;
  /** The user explicitly selected a member for this booking. */
  memberSelectionComplete?: boolean;
  /** A previously chosen time was lost and needs an explicit replacement. */
  needsReplacementTime?: boolean;
}

/** Resolve the fee, location and allowed actions for the visit currently under review. */
export function design20AppointmentDoctor(
  doctor: BookingDoctorSummary,
  selection: AppointmentSelection,
  profile = getDesign20ProfileDoctor(doctor.id, new URLSearchParams({ hospital: selection.hospital })),
): BookingDoctorSummary {
  return {
    ...doctor,
    name: profile?.name ?? doctor.name,
    speciality: selection.specialty ?? doctor.speciality,
    hospital: profile?.hospital ?? doctor.hospital,
    fee: getAppointmentFee(profile?.fee ?? doctor.fee, selection),
    paymentMethods: design20VisitPaymentMethods(doctor, selection.mode),
  };
}

export function design20RegistrationDue(draft: Design20Draft): boolean {
  return draft.receipt ? draft.registrationFeeIncluded === true
    : draft.patients.find(entry => entry.id === draft.selectedPatientId)?.registrationFeeDue === true;
}

export function design20ConfirmedDraft(draft: Design20Draft, receipt: PreviewReceipt): Design20Draft {
  return { ...draft, registrationFeeIncluded: design20RegistrationDue(draft),
    patients: draft.patients.map(entry => entry.id === draft.selectedPatientId ? { ...entry, registrationFeeDue: false } : entry),
    receipt, payment: receipt.payment, failureHold: null, paymentRecovery: undefined,
    confirmedPaymentPending: undefined, confirmedRetryUntil: undefined, reservationSkipped: undefined, stage: "confirmation" };
}

/** Review requires an authenticated account and an explicitly chosen member. */
export function design20HasBookingMember(draft: Design20Draft, authenticated: boolean): boolean {
  return Boolean(authenticated && draft.identity && draft.memberSelectionComplete
    && draft.patients.some(entry => entry.id === draft.selectedPatientId));
}

/** Default only an unanswered member choice; returning bookings keep every explicit choice. */
export function design20DefaultMember(draft: Design20Draft, authenticated: boolean): Design20Draft {
  if (!authenticated || !draft.identity || draft.receipt) return draft;
  const members = draft.patients.filter(entry => Object.keys(patientErrors(entry.patient, draft.identity)).length === 0);
  const chosen = members.find(entry => entry.id === draft.selectedPatientId);
  const member = chosen ?? members.find(entry => entry.id === "existing-self" && entry.patient.relation === "self")
    ?? members.find(entry => entry.patient.relation === "self") ?? members[0];
  if (!member) return draft;
  return { ...draft, selectedPatientId: member.id,
    sponsorshipId: chosen && draft.sponsorshipId !== undefined ? draft.sponsorshipId : defaultSponsorshipForPatient(member),
    stage: draft.stage === "patient" ? "appointment" : draft.stage };
}

/** A new account starts with its own primary member and the online payment default. */
export function design20SignedInDraft(draft: Design20Draft, identity: AuthIdentity): Design20Draft {
  if (draft.receipt) return draft;
  const sameAccount = draft.identity?.method === identity.method && draft.identity.value === identity.value;
  return design20DefaultMember({ ...draft, identity, patients: design17Patients(identity, sameAccount ? draft.patients : []),
    needsReplacementTime: sameAccount ? draft.needsReplacementTime : undefined,
    memberSelectionComplete: sameAccount ? draft.memberSelectionComplete : false,
    selectedPatientId: sameAccount ? draft.selectedPatientId : null, stage: "patient",
    sponsorshipId: sameAccount ? draft.sponsorshipId : undefined, discountCode: sameAccount ? draft.discountCode : undefined,
    useHealthCredits: sameAccount ? draft.useHealthCredits : undefined,
    paymentRecovery: sameAccount ? draft.paymentRecovery : undefined, reservationSkipped: undefined,
    failureHold: sameAccount ? draft.failureHold : null, payment: sameAccount ? draft.payment : "online" }, true);
}

/** Apply the navbar's patient choice without changing appointment or payment selections. */
export function design20WithBookingMember(draft: Design20Draft, preference: BookingMemberSelection): Design20Draft {
  if (!draft.identity || draft.receipt || draft.reservationSkipped) return draft;
  const members = isNewPatientDemoIdentity(draft.identity) ? preference.members.filter(member => !member.id.startsWith("existing-")) : preference.members;
  const missing = members.filter(member => !draft.patients.some(entry => entry.id === member.id));
  // A member can arrive from another doctor or a newer member-selection session.
  // Keep registration status in sync even when this draft already contains the ID.
  const updated = draft.patients.map(entry => {
    const shared = members.find(member => member.id === entry.id);
    return shared?.registrationFeeDue !== undefined && shared.registrationFeeDue !== entry.registrationFeeDue
      ? { ...entry, registrationFeeDue: shared.registrationFeeDue } : entry;
  });
  const existing = updated.some((entry, index) => entry !== draft.patients[index]) ? updated : draft.patients;
  const patients = missing.length ? [...existing, ...missing.map(({ id, registrationFeeDue, ...profile }) => ({ id, registrationFeeDue, patient: patientForIdentity(draft.identity!, { ...profile, phone: profile.phone ?? "", email: profile.email ?? "" }) }))] : existing;
  const member = patients.find(entry => entry.id === preference.selectedId);
  const changed = member && member.id !== draft.selectedPatientId;
  if (!changed && patients === draft.patients) return draft;
  return { ...draft, patients, ...(changed ? { selectedPatientId: member.id, sponsorshipId: defaultSponsorshipForPatient(member) } : {}) };
}

/** The restored featured IDs keep their D20 affiliations throughout the booking journey. */
export function design20Available(selection: AppointmentSelection, now = Date.now()): boolean {
  return Boolean(selection.time) && hasBookablePractice(selection) && isDesign3BookingSlotAvailable(selection.doctorId, selection.date, selection.time,
    selection.mode, selection.hospital, new Date(now), DESIGN16_BOOKING_DAYS, "d20");
}

/** A different member chooses a practice afresh, keeping the consultation mode and date. */
export function design20SelectionForMember(draft: Design20Draft, memberId: string, doctor: BookingDoctorSummary): AppointmentSelection {
  const { selection } = draft;
  if (!draft.memberSelectionComplete || draft.selectedPatientId === memberId) return selection;
  const practices = specialtyPractices(doctor.id);
  const video = selection.mode === "video";
  const practice = practices ? resolvePractice(practices, [], "", video) : undefined;
  const practiceLocations = practice?.specialty ? practices?.[practice.specialty] ?? [] : [];
  const hospital = practice
    ? practice.hospital || (practice.specialty && !video ? closestPreviewHospital(practiceLocations) ?? "" : video ? practiceLocations[0] ?? "" : "")
    : video ? doctor.hospital : closestPreviewHospital((doctor.locations ?? []).map(location => location.name)) ?? doctor.hospital;
  return { doctorId: doctor.id, mode: selection.mode, date: selection.date, time: "", hospital,
    ...(practice?.specialty ? { specialty: practice.specialty } : {}) };
}

export function design20RequestedSelection(doctor: BookingDoctorSummary, params: URLSearchParams, now = Date.now()): AppointmentSelection {
  const locations = doctor.locations ?? [{ name: doctor.hospital, city: doctor.city }];
  const requestedHospital = locations.find(location => location.name === params.get("hospital"))?.name;
  const mode = params.get("mode") === "video" ? "video" : "hospital";
  const practices = specialtyPractices(doctor.id);
  const savedSpecialty = params.get("bookingSpecialty");
  const filteredHospitals = params.getAll("hospitals").filter(name => locations.some(location => location.name === name));
  const explicitHospital = params.has("bookingPractice") || params.has("step") || savedSpecialty ? requestedHospital
    : filteredHospitals.length === 1 ? filteredHospitals[0] : undefined;
  const choices = bookingSpecialties(doctor.id);
  const matches = savedSpecialty ? choices.filter(name => name === savedSpecialty)
    : choices.filter(name => matchesDirectorySpecialty(name, params.getAll("specialties")));
  const practice = practices && resolvePractice(practices, matches, explicitHospital ?? "", mode === "video");
  const specialty = practices ? practice?.specialty : matches.length === 1 ? matches[0] : undefined;
  const hospital = practices
    ? practice?.hospital || (practice?.specialty && mode === "hospital"
      ? closestPreviewHospital(practices[practice.specialty]) ?? ""
      : practice?.specialty && mode === "video" ? practices[practice.specialty][0] ?? "" : "")
    : explicitHospital ?? closestPreviewHospital(locations.map(location => location.name)) ?? requestedHospital ?? doctor.hospital;
  const dates = appointmentDates(now, DESIGN16_BOOKING_DAYS);
  const requested = params.get("date");
  const date = requested && dates.includes(requested) ? requested
    : dates.find(day => getDesign3BookingSlots(doctor.id, day, mode, hospital || doctor.hospital, new Date(now), DESIGN16_BOOKING_DAYS, "d20").some(slot => slot.available)) ?? dates[0];
  return { doctorId: doctor.id, mode, hospital, date, time: "",
    ...(params.has("bookingPractice") && requestedHospital === hospital && mode === "hospital" ? { hospitalConfirmed: true } : {}),
    ...(specialty ? { specialty } : {}) };
}

export function confirmDesign20(draft: Design20Draft, authenticated: boolean, paid: boolean, now = Date.now()): PreviewReceipt | null {
  return authenticated ? confirmDesign15(draft, paid, design20Available(draft.selection, now), now) : null;
}

/** The member page is also the booking summary; no separate review step is needed. */
export function design20PaymentDraft(draft: Design20Draft, payment: PaymentChoice, authenticated: boolean, now = Date.now()): Design20Draft | null {
  const member = draft.patients.find(entry => entry.id === draft.selectedPatientId)?.patient;
  if (!authenticated || !draft.identity || !member || Object.keys(patientErrors(member, draft.identity)).length || draft.receipt ||
    !design20Available(draft.selection, now) || failureHoldExpired(draft.failureHold, draft.selection, now) ||
    (payment === "hospital" && draft.selection.mode !== "hospital")) return null;
  return { ...draft, payment, reservationSkipped: undefined, paymentRecovery: payment === "online" ? draft.paymentRecovery : undefined, stage: payment === "online" ? "payment" : "review" };
}

/** A fully covered booking confirms directly, without ever opening the payment gateway. */
export function design20PaymentIntent(draft: Design20Draft, payment: PaymentChoice, fee: string, authenticated: boolean, now = Date.now()) {
  const next = design20PaymentDraft(draft, payment, authenticated, now);
  if (!next) return null;
  const pricing = design20Pricing(fee, next.discountCode, next.sponsorshipId, next.useHealthCredits, design20RegistrationDue(next));
  return { draft: next, destination: pricing.minorUnits.total === 0 ? "covered" as const : payment === "online" ? "gateway" as const : "hospital" as const };
}

export function design20HealthCreditDraft(draft: Design20Draft, enabled: boolean, authenticated: boolean): Design20Draft | null {
  if (!authenticated || !draft.identity || draft.receipt || draft.stage === "payment" || typeof enabled !== "boolean") return null;
  return { ...draft, useHealthCredits: enabled };
}

/** Dismissing payment returns to the same summary; an expired time needs a fresh choice. */
export function design20SummaryDraft(draft: Design20Draft, now = Date.now()): Design20Draft {
  if (draft.receipt) return draft;
  const available = design20Available(draft.selection, now) && !failureHoldExpired(draft.failureHold, draft.selection, now);
  const needsReplacementTime = !available && Boolean(draft.selection.time || draft.needsReplacementTime);
  return { ...draft, stage: draft.identity && draft.selectedPatientId ? "appointment" : "patient",
    selection: available ? draft.selection : { ...draft.selection, time: "" },
    needsReplacementTime: needsReplacementTime || undefined,
    failureHold: available ? draft.failureHold : null, reservationSkipped: undefined,
    paymentRecovery: available ? draft.paymentRecovery : undefined };
}

/** Save an editor's complete appointment atomically, keeping member and discount choices. */
export function design20SavedAppointment(draft: Design20Draft, selection: AppointmentSelection, authenticated: boolean, now = Date.now()): Design20Draft | null {
  if (!authenticated || !draft.identity || draft.receipt || selection.doctorId !== draft.doctorId || !design20Available(selection, now)) return null;
  const activeHold = draft.failureHold && holdIsActive(draft.failureHold, selection, now) ? draft.failureHold : null;
  const failureHold = getOrCreateHold(activeHold, selection, now);
  return { ...draft, selection: { ...selection }, needsReplacementTime: undefined, failureHold, reservationSkipped: undefined,
    paymentRecovery: activeHold ? draft.paymentRecovery : undefined,
    stage: draft.selectedPatientId ? "appointment" : "patient", payment: selection.mode === "video" ? "online" : draft.payment };
}

/** Browser Back from the summary restores its edited choices; explicit listing actions keep their own context. */
export function design20CanRestoreSelection(saved: Design15Draft | null, requested: AppointmentSelection, dateExplicit: boolean, resume = false, returnFromSummary = false): boolean {
  return Boolean(saved && saved.doctorId === requested.doctorId && !saved.receipt && (returnFromSummary || (
    saved.selection.mode === requested.mode && saved.selection.hospital === requested.hospital && saved.selection.specialty === requested.specialty &&
    (resume || !dateExplicit || saved.selection.date === requested.date)
  )));
}

/** Guest choices are kept in application memory; account details use the server draft store. */
export function parseDesign20Draft(value: unknown, expectedDoctorId?: string): Design20Draft | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  if (typeof raw.doctorId !== "string" || (expectedDoctorId !== undefined && raw.doctorId !== expectedDoctorId)) return null;
  const registrationFeeIncluded = raw.registrationFeeIncluded;
  if (registrationFeeIncluded !== undefined && typeof registrationFeeIncluded !== "boolean") return null;
  const sponsorshipId = raw.sponsorshipId;
  if (sponsorshipId !== undefined && sponsorshipId !== null && !isSponsorshipId(sponsorshipId)) return null;
  if (sponsorshipId && (!raw.identity || !raw.selectedPatientId)) return null;
  const memberSelectionComplete = raw.memberSelectionComplete;
  if (raw.needsReplacementTime !== undefined && typeof raw.needsReplacementTime !== "boolean") return null;
  if (memberSelectionComplete !== undefined && typeof memberSelectionComplete !== "boolean") return null;
  if (memberSelectionComplete && (!raw.identity || !raw.selectedPatientId)) return null;
  const useHealthCredits = raw.useHealthCredits;
  if (useHealthCredits !== undefined && typeof useHealthCredits !== "boolean") return null;
  if (useHealthCredits && !raw.identity) return null;
  const paymentRecovery = raw.paymentRecovery;
  const confirmedPaymentPending = raw.confirmedPaymentPending;
  const confirmedRetryUntil = raw.confirmedRetryUntil;
  const reservationSkipped = raw.reservationSkipped;
  if (paymentRecovery !== undefined && paymentRecovery !== "cancelled" && paymentRecovery !== "failed") return null;
  if (confirmedPaymentPending !== undefined && confirmedPaymentPending !== "cancelled" && confirmedPaymentPending !== "failed") return null;
  if (confirmedPaymentPending && (!raw.receipt || raw.payment !== "hospital" || paymentRecovery || raw.failureHold)) return null;
  if (confirmedRetryUntil !== undefined && (!confirmedPaymentPending || typeof confirmedRetryUntil !== "number" || !Number.isSafeInteger(confirmedRetryUntil) || confirmedRetryUntil <= 0)) return null;
  if (reservationSkipped !== undefined && typeof reservationSkipped !== "boolean") return null;
  if (paymentRecovery && (!raw.identity || !raw.selectedPatientId || !raw.failureHold || raw.receipt || raw.payment !== "online")) return null;
  if (reservationSkipped && (!paymentRecovery || raw.stage !== "review")) return null;
  const selectionInput = raw.selection as Partial<AppointmentSelection> | null;
  const practices = specialtyPractices(raw.doctorId);
  if (selectionInput?.specialty !== undefined && (typeof selectionInput.specialty !== "string"
    || !bookingSpecialties(raw.doctorId).includes(selectionInput.specialty)
    || (practices && selectionInput.hospital && !practices[selectionInput.specialty].includes(selectionInput.hospital))
    || (selectionInput.time && !selectionInput.hospital))) return null;
  if (raw.identity) {
    // An optional online attempt never changes the existing hospital receipt
    // until it succeeds. Validate the receipt normally, then restore its overlay.
    const confirmedGateway = Boolean(raw.receipt && raw.stage === "payment" && raw.payment === "hospital");
    const safe = parseDesign15Draft(confirmedGateway ? { ...raw, stage: "confirmation" } : raw, raw.doctorId);
    if (!safe) return null;
    if (practices && !safe.receipt && !safe.selection.specialty && safe.selection.hospital) {
      const inferred = resolvePractice(practices, [], safe.selection.hospital).specialty;
      if (inferred) {
        safe.selection = { ...safe.selection, specialty: inferred };
        if (safe.failureHold) safe.failureHold = { ...safe.failureHold, selection: { ...safe.selection } };
      }
    }
    return {
      ...safe,
      ...(raw.needsReplacementTime && !safe.selection.time && !safe.receipt ? { needsReplacementTime: true } : {}),
      ...(confirmedGateway ? { stage: "payment" as const } : {}),
      ...(registrationFeeIncluded !== undefined ? { registrationFeeIncluded } : {}),
      ...(memberSelectionComplete !== undefined ? { memberSelectionComplete } : {}),
      ...(sponsorshipId !== undefined ? { sponsorshipId } : {}),
      ...(useHealthCredits !== undefined ? { useHealthCredits } : {}),
      ...(paymentRecovery ? { paymentRecovery } : {}),
      ...(confirmedPaymentPending && safe.receipt ? {
        confirmedPaymentPending,
        confirmedRetryUntil: undefined,
      } : {}),
      ...(reservationSkipped ? { reservationSkipped } : {}),
    };
  }
  if (raw.stage !== "patient" || !Array.isArray(raw.patients) || raw.patients.length || raw.selectedPatientId || raw.failureHold || raw.receipt ||
    typeof raw.selection !== "object" || raw.selection === null || Array.isArray(raw.selection)) return null;
  const selection = raw.selection as Record<string, unknown>;
  const time = selection.time;
  if (typeof time !== "string" || (time && !/^(0[1-9]|1[0-2]):[0-5]\d [AP]M$/.test(time))) return null;
  const safe = parseDesign15Draft({ ...raw, selection: { ...selection, time: "" } }, raw.doctorId);
  return safe ? { ...safe, ...(registrationFeeIncluded !== undefined ? { registrationFeeIncluded } : {}), selection: { ...safe.selection, time } } : null;
}

export function design20ListingReturnTo(returnTo: string): string {
  const safe = new URL(design17ListingReturnTo(returnTo, "d17-lite"), "https://nh.local");
  safe.searchParams.set("design", "d21");
  safe.searchParams.delete("booking");
  safe.searchParams.delete("bookingMode");
  safe.searchParams.delete("bookingResume");
  safe.searchParams.delete("bookingEntry");
  safe.searchParams.delete("bookingSpecialty");
  safe.searchParams.delete("bookingPractice");
  safe.searchParams.delete("hospital");
  safe.searchParams.delete("date");
  safe.searchParams.delete("step");
  safe.searchParams.delete("ref");
  safe.searchParams.delete("time");
  return `${safe.pathname}?${safe.searchParams}`;
}

export function design20InlineUrl(draft: Design15Draft, returnTo: string): string {
  const url = new URL(design20ListingReturnTo(returnTo), "https://nh.local");
  url.searchParams.set("booking", draft.doctorId);
  // The summary can edit this appointment after the listing history entry was
  // created. On Back, prefer the saved draft over the entry's older context.
  url.searchParams.set("bookingResume", "1");
  // The directory's consultation filter and the selected card's choice are
  // independent. Returning from review must not refilter neighbouring cards.
  url.searchParams.set("bookingMode", draft.selection.mode);
  url.searchParams.set("hospital", draft.selection.hospital);
  if (draft.selection.specialty) url.searchParams.set("bookingSpecialty", draft.selection.specialty);
  url.searchParams.set("date", draft.selection.date);
  return `${url.pathname}?${url.searchParams}`;
}

/** Retain only this clinician's local profile route and its deliberate design preview. */
export function design20ProfileEntryUrl(entry: string | null | undefined, doctorId: string): string | undefined {
  if (!entry?.startsWith("/") || entry.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(entry)) return undefined;
  try {
    const url = new URL(entry, "https://nh.local");
    const match = /^\/doctors\/([^/]+)\/?$/.exec(url.pathname);
    const doctor = getDesign20DirectoryDoctor(doctorId);
    const source = match ? getDesign20DirectoryDoctor(decodeURIComponent(match[1])) : null;
    if (url.origin !== "https://nh.local" || !doctor || source?.id !== doctor.id) return undefined;
    const profileDesign = url.searchParams.get("profileDesign");
    const preview = new URLSearchParams();
    if (profileDesign === "1" || profileDesign === "2") preview.set("profileDesign", profileDesign);
    const slotPreview = url.searchParams.get("slotPreview");
    if (slotPreview === "1" || slotPreview === "2" || slotPreview === "3" || slotPreview === "3b" || slotPreview === "3c" || slotPreview === "3r" || slotPreview === "4" || slotPreview === "5" || slotPreview === "6") preview.set("slotPreview", slotPreview);
    return doctorProfilePath(doctor) + (preview.size ? `?${preview}` : "");
  } catch { return undefined; }
}

/** A visible Back action also works after refresh, without depending on browser history. */
export function design20BackUrl(draft: Design15Draft, returnTo: string, bookingEntry?: string | null): string {
  const entry = design20ProfileEntryUrl(bookingEntry, draft.doctorId);
  if (!entry) return design20InlineUrl(draft, returnTo);
  const url = new URL(entry, "https://nh.local");
  url.searchParams.set("design", "d20");
  url.searchParams.set("returnTo", design20ListingReturnTo(returnTo));
  url.searchParams.set("booking", draft.doctorId);
  url.searchParams.set("bookingResume", "1");
  url.searchParams.set("mode", draft.selection.mode);
  url.searchParams.set("hospital", draft.selection.hospital);
  if (draft.selection.specialty) url.searchParams.set("bookingSpecialty", draft.selection.specialty);
  url.searchParams.set("date", draft.selection.date);
  return `${url.pathname}?${url.searchParams}`;
}

export function design20FlowUrl(draft: Design15Draft, returnTo: string, bookingEntry?: string | null, summaryDesign?: string | null): string {
  const listing = design20ListingReturnTo(returnTo);
  const params = new URLSearchParams({ design: "d20", returnTo: listing,
    mode: draft.selection.mode, hospital: draft.selection.hospital, date: draft.selection.date });
  if (draft.selection.specialty) params.set("bookingSpecialty", draft.selection.specialty);
  const entry = design20ProfileEntryUrl(bookingEntry, draft.doctorId);
  if (entry) params.set("bookingEntry", entry);
  const previewSource = new URL(entry ?? listing, "https://nh.local");
  const slotPreview = previewSource.searchParams.get("slotPreview");
  if (slotPreview === "1" || slotPreview === "2" || slotPreview === "3" || slotPreview === "3b" || slotPreview === "3c" || slotPreview === "3r" || slotPreview === "4" || slotPreview === "5" || slotPreview === "6") params.set("slotPreview", slotPreview);
  if (draft.receipt) {
    params.set("ref", draft.receipt.ref);
    return `/doctors/${encodeURIComponent(draft.doctorId)}/book/confirmation?${params}`;
  }
  params.set("step", draft.stage);
  if (summaryDesign && /^[1-5]$/.test(summaryDesign)) params.set("summaryDesign", summaryDesign);
  if ((draft as Design20Draft).reservationSkipped) params.set("reservation", "1");
  return `/doctors/${encodeURIComponent(draft.doctorId)}/book?${params}`;
}

/** A time click never authenticates. Only the explicit continuation asks for sign-in. */
export function design20ContinuePhase(draft: Design15Draft, authenticated: boolean, now = Date.now()): Design20Phase {
  if (!design20Available(draft.selection, now) || failureHoldExpired(draft.failureHold, draft.selection, now)) return "slots";
  return authenticated ? "member" : "auth";
}

export function design20SafeStep(requested: string | null, draft: Design20Draft, authenticated: boolean, now = Date.now()): Design15Step {
  if (!authenticated || !draft.identity || !draft.selectedPatientId) return "patient";
  if (draft.receipt) return "confirmation";
  if (draft.paymentRecovery && draft.failureHold && (draft.reservationSkipped || failureHoldExpired(draft.failureHold, draft.selection, now))) return "review";
  if (requested === "patient") return "patient";
  if (!design20Available(draft.selection, now) || failureHoldExpired(draft.failureHold, draft.selection, now) || requested === "appointment") return "appointment";
  return requested === "payment" && draft.payment === "online" ? "payment" : "review";
}

/** Context changes must not silently transfer a time between hospitals or consultation modes. */
export function design20ChangedSelection(current: AppointmentSelection, incoming: AppointmentSelection): AppointmentSelection {
  const contextChanged = current.doctorId !== incoming.doctorId || current.hospital !== incoming.hospital || current.mode !== incoming.mode || current.date !== incoming.date;
  return { ...incoming, time: contextChanged ? "" : incoming.time };
}
