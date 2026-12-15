"use client";

import { getAppointmentFee } from "@/features/booking/executiveSlots";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { isNewPatientDemoSession } from "@/features/auth/demo-session";
import { useAuthState } from "@/features/auth/hooks/useAuthState";
import type { BookingDoctorSummary } from "../types";
import type { AppointmentSelection, PatientDraft, PaymentChoice } from "../design7/model";
import { getOrCreateHold, remainingHoldSeconds, sameSelection } from "../design7/model";
import { isNewPatientDemoIdentity, NEW_PATIENT_DEMO_PHONE, type AuthIdentity } from "../design15/auth";
import { failureHoldExpired, patientErrors, type Design15Step } from "../design15/model";
import { design20VisitPaymentMethods, getDesign20ProfileDoctor } from "@/features/search/design20Directory";
import { defaultSponsorshipForPatient, isDesign20CouponEligible, isSponsorshipId, normalizeDesign20Coupon, type SponsorshipId } from "./pricing";
import { design17Patients } from "../design17/patients";
import { getBookingMemberSelection, getServerBookingMemberSelection, rememberBookingMembers, resetBookingMemberSelection, subscribeBookingMembers } from "./memberSelection";
import { loadDesign20Draft, rememberDesign20Draft, saveDesign20Draft } from "./draft";
import { design20ConfirmedDraft, design20HasBookingMember, design20SelectionForMember, design20WithBookingMember, design20BackUrl, design20ProfileEntryUrl, confirmDesign20, design20Available, design20RequestedSelection, design20CanRestoreSelection, design20ChangedSelection, design20ContinuePhase, design20DefaultMember, design20FlowUrl, design20HealthCreditDraft, design20InlineUrl, design20ListingReturnTo, design20PaymentIntent, design20SavedAppointment, design20SignedInDraft, design20SummaryDraft, design20SafeStep, type Design20Draft, type Design20Phase } from "./model";

import { confirmDesign20AfterPaymentInterruption, interruptDesign20Payment, keepConfirmedHospitalPayment, settleDesign20ConfirmedPayment, skipDesign20Payment, startDesign20ConfirmedPayment } from "./paymentRecovery";

const ACCOUNT: AuthIdentity = { method: "email", value: "signed-in@nh.example" };
const sessionAccount = (): AuthIdentity => isNewPatientDemoSession() ? { method: "mobile", value: NEW_PATIENT_DEMO_PHONE } : ACCOUNT;
export interface Design20BookingOptions {
  initialSelection?: AppointmentSelection;
  returnTo: string;
  inline?: boolean;
  onCancelBooking?: () => void;
  /** Keep the doctor profile in browser history when continuing from its booking bar. */
  preserveEntry?: boolean;
  /** Restore unfinished choices when reopening this card without a new filter intent. */
  resume?: boolean;
  confirmationRef?: string;
}

import { navigateBookingScreen } from "../shared/bookingScreenMotion";

export default function useDesign20Booking(doctor: BookingDoctorSummary, options: Design20BookingOptions) {
  const params = useSearchParams();
  const router = useRouter();
  const memberPreference = useSyncExternalStore(subscribeBookingMembers, getBookingMemberSelection, getServerBookingMemberSelection);
  const returnTo = design20ListingReturnTo(options.returnTo);
  const bookingEntry = useRef(design20ProfileEntryUrl(params.get("bookingEntry"), doctor.id));
  const { isUserLoggedIn } = useAuthState();
  const [authReady, setAuthReady] = useState(false);
  const authenticated = useRef(isUserLoggedIn);
  const initial = useRef({ query: params.toString(), selection: options.initialSelection, resume: options.resume });
  const [draft, setDraft] = useState<Design20Draft>(() => {
    const query = new URLSearchParams(params.toString());
    return { version: 1, doctorId: doctor.id, identity: null, patients: [], selectedPatientId: null,
      selection: options.initialSelection ?? design20RequestedSelection(doctor, query), stage: "patient", payment: "online", failureHold: null, receipt: null };
  });
  const latest = useRef(draft);
  const [loaded, setLoaded] = useState(false);
  const [phase, setPhase] = useState<Design20Phase>("slots");
  const currentPhase = useRef<Design20Phase>("slots");
  const [busy, setBusy] = useState(false);
  const committing = useRef(false);
  const reviewing = useRef(false);
  const [now, setNow] = useState(() => Date.now());
  const [memberFeedback, setMemberFeedback] = useState("");
  useEffect(() => {
    if (!memberFeedback) return;
    const timer = window.setTimeout(() => setMemberFeedback(""), 4000);
    return () => window.clearTimeout(timer);
  }, [memberFeedback]);
  const [notice, setNotice] = useState("");
  const [paymentOutcome, setPaymentOutcome] = useState<"success" | "failure">("success");
  const [recoveryUnavailable, setRecoveryUnavailable] = useState(false);
  const [missingReceipt, setMissingReceipt] = useState(false);
  const currentFee = (value: Design20Draft) => getAppointmentFee(
    getDesign20ProfileDoctor(doctor.id, new URLSearchParams({ hospital: value.selection.hospital }))?.fee ?? doctor.fee,
    value.selection,
  );
  const reconcileCoupon = (value: Design20Draft): Design20Draft => value.discountCode && !isDesign20CouponEligible(currentFee(value), value.discountCode, value.sponsorshipId)
    ? { ...value, discountCode: undefined } : value;
  const update = (next: Design20Draft) => { latest.current = next; rememberDesign20Draft(next); setDraft(next); };
  const changePhase = (next: Design20Phase) => { currentPhase.current = next; setPhase(next); };

  // useAuthState reads this tab's session in its mount effect. Wait for that
  // first render update before restoring an immediately available memory draft.
  useEffect(() => { setAuthReady(true); }, []);
  useEffect(() => { authenticated.current = isUserLoggedIn; }, [isUserLoggedIn]);
  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    void loadDesign20Draft(doctor.id).then(stored => {
      if (cancelled) return;
      const saved = isNewPatientDemoIdentity(stored?.identity) === isNewPatientDemoSession() ? stored : null;
      const query = new URLSearchParams(initial.current.query);
      const requested = latest.current.selection;
      const returnFromSummary = options.inline === true && query.get("bookingResume") === "1" && query.get("booking") === doctor.id;
      const sameContext = design20CanRestoreSelection(saved, requested, Boolean(query.get("date")), initial.current.resume, returnFromSummary);
      let next = latest.current;
      if (options.confirmationRef !== undefined) {
        if (saved?.receipt?.ref === options.confirmationRef) next = saved;
        else setMissingReceipt(true);
      } else if (saved && sameContext && !saved.receipt) {
        next = { ...saved, reservationSkipped: options.inline ? undefined : saved.reservationSkipped, stage: options.inline ? "patient" : design20SafeStep(query.get("step") ?? saved.stage, saved, authenticated.current) };
      } else if (saved && authenticated.current) {
        next = { ...next, identity: saved.identity, patients: saved.patients, selectedPatientId: saved.selectedPatientId, memberSelectionComplete: !options.inline && saved.memberSelectionComplete, useHealthCredits: saved.useHealthCredits };
      }
      if (requested.hospitalConfirmed && requested.hospital === next.selection.hospital && !next.receipt) {
        next = { ...next, selection: { ...next.selection, hospitalConfirmed: true } };
      }
      if (!authenticated.current && !next.receipt) next = { ...next, identity: null, patients: [], selectedPatientId: null, memberSelectionComplete: false, needsReplacementTime: undefined, selection: next.identity ? requested : next.selection, stage: "patient", failureHold: null, paymentRecovery: undefined, reservationSkipped: undefined, sponsorshipId: undefined, discountCode: undefined, useHealthCredits: undefined };
      if (authenticated.current && !next.identity) next = design20SignedInDraft(next, sessionAccount());
      if (next.identity && !next.receipt) next = { ...next, patients: design17Patients(next.identity, next.patients) };
      next = design20DefaultMember(design20WithBookingMember(next, getBookingMemberSelection()), authenticated.current);
      if (authenticated.current) rememberBookingMembers(next.patients, next.selectedPatientId);
      if (!next.receipt) next = reconcileCoupon(next);
      if (next.stage === "review" && next.selection.time && !next.failureHold && !next.receipt) {
        next = { ...next, failureHold: getOrCreateHold(null, next.selection) };
      }
      const hasRecoveryOutcome = !options.inline && next.paymentRecovery && next.failureHold;
      if (!next.receipt && !hasRecoveryOutcome && !next.reservationSkipped && next.selection.time && (!design20Available(next.selection) || failureHoldExpired(next.failureHold, next.selection))) {
        next = design20SummaryDraft(next);
      }
      if (next.identity && next.selectedPatientId && next.stage === "patient") next = { ...next, stage: "appointment" };
      update(next);
      if (options.inline && authenticated.current && !returnFromSummary && !(next.needsReplacementTime && design20HasBookingMember(next, true))) changePhase("member");
      setLoaded(true); setNow(Date.now());
    });
    return () => { cancelled = true; };
  }, [authReady, doctor.id, options.confirmationRef, options.inline]);

  useEffect(() => {
    if (loaded && !missingReceipt) void saveDesign20Draft(draft).then(saved => setRecoveryUnavailable(!saved));
  }, [draft, loaded, missingReceipt]);
  useEffect(() => {
    const refresh = () => {
      const time = Date.now();
      setNow(time);

    };
    if (!draft.failureHold) return;
    refresh();
    const timer = window.setInterval(refresh, 1000);
    window.addEventListener("focus", refresh);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, [draft.failureHold, draft.stage]);
  useEffect(() => {
    if (options.inline) return;
    const pop = () => {
      if (!window.location.pathname.endsWith(`/doctors/${encodeURIComponent(doctor.id)}/book`)) return;
      const current = latest.current;
      update({ ...current, stage: design20SafeStep(new URLSearchParams(window.location.search).get("step"), current, authenticated.current) });
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, [doctor.id, options.inline]);

  const returnToSlotPicker = () => { changePhase("slots"); setNotice(""); };
  const onSignedIn = (identity: AuthIdentity = sessionAccount()) => {
    authenticated.current = true;
    const current = isNewPatientDemoIdentity(identity)
      ? { ...latest.current, identity: null, patients: [], selectedPatientId: null, receipt: null }
      : latest.current;
    // Reauthentication reveals the completed receipt as booked. It must not
    // turn the receipt back into an editable draft or recheck a past slot.
    if (current.receipt) {
      rememberBookingMembers(current.patients, current.selectedPatientId);
      update({ ...current, stage: "confirmation" });
      changePhase("member");
      setNotice("");
      return;
    }
    const next = reconcileCoupon(design20WithBookingMember(design20SignedInDraft(current, identity), getBookingMemberSelection()));
    rememberBookingMembers(next.patients, next.selectedPatientId);
    update(next);
    changePhase(options.inline ? "booking-member" : "member");
    if (options.inline) { setNotice(""); return; }
    if (design20ContinuePhase(next, true) === "slots") {
      changePhase("slots");
      update(design20SummaryDraft(next));
      return;
    }
    setNotice("");

  };

  const go = (stage: Design15Step, changes: Partial<Design20Draft> = {}) => {
    if (committing.current || reviewing.current) return;
    let next = { ...latest.current, ...changes, stage };
    if (stage === "appointment" || stage === "patient") {
      next = { ...next, reservationSkipped: undefined, stage: authenticated.current && next.selectedPatientId ? "appointment" : "patient" };
      update(next); changePhase("slots"); setNotice("");
      if (!options.inline) window.history.replaceState(null, "", design20FlowUrl(next, returnTo, bookingEntry.current, params.get("summaryDesign")));
      return;
    }
    if (!authenticated.current) { changePhase("auth"); return; }
    if (!next.selectedPatientId) { changePhase("member"); return; }
    if (stage === "payment" && !validSlot()) return;
    update(next); setNotice("");
    // These are states of one summary page, including its payment overlay.
    window.history.replaceState(null, "", design20FlowUrl(next, returnTo, bookingEntry.current, params.get("summaryDesign")));
  };

  const memberAppointment = (current: Design20Draft, id: string) => {
    const selection = options.inline ? design20SelectionForMember(current, id, doctor) : current.selection;
    return selection === current.selection ? {} : {
      selection, failureHold: null, paymentRecovery: undefined, needsReplacementTime: undefined,
    };
  };
  const selectPatient = (id: string) => {
    if (!busy && !committing.current && !reviewing.current && !latest.current.receipt && authenticated.current && latest.current.patients.some(patient => patient.id === id)) {
      const current = latest.current;
      const sponsorshipId = current.selectedPatientId === id && current.sponsorshipId !== undefined ? current.sponsorshipId
        : defaultSponsorshipForPatient(current.patients.find(entry => entry.id === id));
      const next = reconcileCoupon({ ...current, ...memberAppointment(current, id), selectedPatientId: id, memberSelectionComplete: true, stage: "appointment", sponsorshipId });
      update(next);
      rememberBookingMembers(next.patients, id);
      setNotice(current.discountCode && !next.discountCode ? "The coupon no longer meets its minimum amount after this benefit. Choose another coupon." : "");
    }
  };
  const addPatient = (patient: PatientDraft, registrationFeeDue = true, id: string = crypto.randomUUID()) => {
    const current = latest.current;
    if (busy || committing.current || reviewing.current || current.receipt || !authenticated.current || !current.identity || Object.keys(patientErrors(patient, current.identity)).length) return null;
    const saved = { id, patient, registrationFeeDue };
    const patients = current.patients.some(entry => entry.id === id)
      ? current.patients.map(entry => entry.id === id ? saved : entry)
      : [...current.patients, saved];
    const next = reconcileCoupon({ ...current, ...memberAppointment(current, id), patients, selectedPatientId: id, memberSelectionComplete: true, stage: "appointment" as const, sponsorshipId: null });
    update(next);
    rememberBookingMembers(next.patients, id);
    setNotice("");
    return id;
  };
  const selectTime = (incoming: AppointmentSelection, action?: "available-slot") => {
    if (!loaded || busy || committing.current || reviewing.current || incoming.doctorId !== doctor.id) return;
    const current = latest.current;
    const selection = action === "available-slot" ? { ...incoming } : design20ChangedSelection(current.selection, incoming);
    const failureHold = current.failureHold && sameSelection(current.failureHold.selection, selection) ? current.failureHold : null;
    if (selection.time && (!design20Available(selection) || failureHoldExpired(failureHold, selection))) {
      update(design20SummaryDraft({ ...current, selection, failureHold }));
      setNow(Date.now());
      setNotice("");
      return;
    }
    const next: Design20Draft = { ...current, stage: authenticated.current && current.selectedPatientId ? "appointment" : "patient", selection, failureHold, paymentRecovery: failureHold ? current.paymentRecovery : undefined, reservationSkipped: undefined,
      needsReplacementTime: selection.time ? undefined : current.needsReplacementTime,
      receipt: null, payment: selection.mode === "video" ? "online" : current.payment };
    update(reconcileCoupon(next));
    if (!options.inline) window.history.replaceState(null, "", design20FlowUrl(next, returnTo, bookingEntry.current, params.get("summaryDesign")));
    // Keep the listing URL and scroll position stable while the visitor explores slots.
    if (currentPhase.current === "auth") changePhase("slots");
    setNotice(""); setNow(Date.now());
  };
  const saveAppointment = (selection: AppointmentSelection): boolean => {
    if (!loaded || busy || committing.current || reviewing.current) return false;
    const next = design20SavedAppointment(latest.current, selection, authenticated.current);
    if (!next) return false;
    const reconciled = reconcileCoupon(next);
    update(reconciled); setNotice(next.discountCode && !reconciled.discountCode ? "The coupon no longer meets its minimum amount. Choose another coupon." : ""); setNow(Date.now());
    if (!options.inline) window.history.replaceState(null, "", design20FlowUrl(next, returnTo, bookingEntry.current, params.get("summaryDesign")));
    return true;
  };
  const validSlot = () => {
    const current = latest.current;
    if (design20ContinuePhase(current, authenticated.current) === "slots") {
      const next = design20SummaryDraft(current);
      update(next);
      if (!options.inline) window.history.replaceState(null, "", design20FlowUrl(next, returnTo, bookingEntry.current, params.get("summaryDesign")));
      changePhase("slots"); setNotice(next.needsReplacementTime ? "" : "Choose an available time to continue."); setNow(Date.now()); return false;
    }
    return true;
  };
  const ready = () => {
    if (!validSlot()) return false;
    if (!authenticated.current) { changePhase("auth"); return false; }
    if (!latest.current.identity || !latest.current.patients.some(patient => patient.id === latest.current.selectedPatientId)) {
      changePhase("member"); setNotice("Choose a member to continue."); return false;
    }
    return true;
  };
  const openBookingSummary = async () => {
    if (busy || committing.current || reviewing.current || !validSlot() || !authenticated.current || !latest.current.identity) return;
    reviewing.current = true; setBusy(true);
    const reviewedDraft = reconcileCoupon(design20WithBookingMember(latest.current, getBookingMemberSelection()));
    const next: Design20Draft = { ...reviewedDraft, stage: options.inline ? "review" : "patient",
      failureHold: getOrCreateHold(reviewedDraft.failureHold, reviewedDraft.selection) };
    update(next); changePhase(options.inline ? "slots" : "member"); setNotice("");
    const saved = await saveDesign20Draft(next);
    setRecoveryUnavailable(!saved);
    // An account may sign out while the save is in flight. Never navigate with
    // the previous account's member data after that event.
    const sameAccount = latest.current.identity?.method === next.identity?.method && latest.current.identity?.value === next.identity?.value;
    if (authenticated.current && sameAccount && sameSelection(latest.current.selection, next.selection) && options.inline) {
      // Back from the summary must reopen the choices the user actually made, even if
      // they changed the hospital or date after entering from the doctor card.
      if (options.preserveEntry) {
        bookingEntry.current = design20ProfileEntryUrl(`${window.location.pathname}${window.location.search}`, doctor.id);
        window.history.replaceState(null, "", design20BackUrl(next, returnTo, bookingEntry.current));
      } else window.history.replaceState(null, "", design20InlineUrl(next, returnTo));
      navigateBookingScreen("summary", () => router.push(design20FlowUrl(next, returnTo, bookingEntry.current, params.get("summaryDesign"))));
    }
    else if (authenticated.current && sameAccount && !options.inline) window.history.replaceState(null, "", design20FlowUrl(next, returnTo, bookingEntry.current, params.get("summaryDesign")));
    setBusy(false); reviewing.current = false;
  };
  useEffect(() => {
    if (!loaded) return;
    const current = latest.current;
    if (!isUserLoggedIn) {
      resetBookingMemberSelection();
      if (current.identity && !current.receipt) update({ ...current, identity: null, patients: [], selectedPatientId: null, memberSelectionComplete: false, needsReplacementTime: undefined, selection: { ...current.selection, time: "" }, stage: "patient", failureHold: null, paymentRecovery: undefined, reservationSkipped: undefined, sponsorshipId: undefined, discountCode: undefined, useHealthCredits: undefined });
      return;
    }
    if (current.receipt) { rememberBookingMembers(current.patients, current.selectedPatientId); return; }
    // An auth event may arrive before or after the shared dialog's callback.
    // Both paths use the same continuation; its synchronous lock prevents double navigation.
    if (currentPhase.current === "auth") onSignedIn(current.identity ?? sessionAccount());
    else if (!current.identity) update(reconcileCoupon(design20WithBookingMember(design20SignedInDraft(current, sessionAccount()), getBookingMemberSelection())));
  }, [loaded, isUserLoggedIn]);
  useEffect(() => {
    if (!loaded || !isUserLoggedIn || busy || committing.current || reviewing.current) return;
    const current = latest.current;
    const next = design20WithBookingMember(current, memberPreference);
    if (next !== current) update(reconcileCoupon({ ...next,
      ...(next.selectedPatientId ? memberAppointment(current, next.selectedPatientId) : {}),
    }));
  }, [loaded, isUserLoggedIn, busy, memberPreference]);
  // Retained for existing entry points; the destination combines member selection and review.
  const reviewAppointment = () => openBookingSummary();
  const continueBooking = () => {
    if (!loaded || busy || committing.current || reviewing.current) return;
    if (!validSlot()) return;
    if (!authenticated.current) { changePhase("auth"); setNotice(""); return; }
    if (options.inline && !design20HasBookingMember(latest.current, true)) { changePhase("booking-member"); setNotice(""); return; }
    void openBookingSummary();
  };
  const saveConfirmation = async (next: Design20Draft) => {
    committing.current = true; setBusy(true);
    rememberBookingMembers(next.patients, next.selectedPatientId);
    const saved = await saveDesign20Draft(next);
    const showReceipt = () => {
      setRecoveryUnavailable(!saved); update(next); setNotice("");
      if (saved) router.replace(design20FlowUrl(next, returnTo, bookingEntry.current, params.get("summaryDesign")));
      setBusy(false); committing.current = false;
    };
    if (latest.current.receipt) showReceipt();
    else navigateBookingScreen("outcome", showReceipt);
  };
  const finish = async (paid: boolean, current = latest.current) => {
    if (committing.current || !ready()) return;
    const receipt = confirmDesign20(current, authenticated.current, paid);
    if (!receipt) return;
    await saveConfirmation(design20ConfirmedDraft(current, receipt));
  };
  const submitReview = async (payment: PaymentChoice = latest.current.payment) => {
    if (busy || committing.current || reviewing.current || !ready()) return;
    const intent = design20PaymentIntent(latest.current, payment, currentFee(latest.current), authenticated.current);
    if (!intent) return;
    const allowed = design20VisitPaymentMethods(doctor, intent.draft.selection.mode);
    if (intent.destination !== "covered" && allowed && !allowed.includes(payment)) return;
    const next = intent.draft;
    if (intent.destination !== "gateway") {
      await finish(intent.destination === "covered" && payment === "online", next);
      return;
    }
    reviewing.current = true; setBusy(true);
    const saved = await saveDesign20Draft(next);
    setRecoveryUnavailable(!saved);
    const sameAccount = latest.current.identity?.method === next.identity?.method && latest.current.identity?.value === next.identity?.value;
    if (authenticated.current && sameAccount && sameSelection(latest.current.selection, next.selection) && validSlot()) {
      update(next); setNotice("");
      window.history.replaceState(null, "", design20FlowUrl(next, returnTo, bookingEntry.current, params.get("summaryDesign")));
    }
    setBusy(false); reviewing.current = false;
  };
  const handleInterruptedPayment = async (status: "failed" | "cancelled") => {
    const current = latest.current;
    const showRecovery = () => go("review", interruptDesign20Payment(current, status));
    if (current.failureHold && current.paymentRecovery) showRecovery();
    else navigateBookingScreen("outcome", showRecovery);
    setNow(Date.now());
    setPaymentOutcome("success");
  };
  const payAtHospitalAfterFailure = async () => {
    const current = latest.current;
    if (busy || committing.current || reviewing.current || !authenticated.current) return;
    const hospitalAllowed = design20VisitPaymentMethods(doctor, current.selection.mode)?.includes("hospital") ?? false;
    const confirmed = confirmDesign20AfterPaymentInterruption(current, authenticated.current, hospitalAllowed, current.paymentRecovery ?? "failed");
    if (confirmed) await saveConfirmation(confirmed);
  };
  const closePayment = async () => {
    if (busy || committing.current || reviewing.current || latest.current.stage !== "payment") return;
    if (latest.current.receipt) {
      const next = settleDesign20ConfirmedPayment(latest.current, "cancelled");
      if (next) { update(next); setNotice(""); }
      return;
    }
    await handleInterruptedPayment("cancelled");
  };
  const skipPayment = async () => {
    if (busy || committing.current || reviewing.current || !authenticated.current) return;
    const next = skipDesign20Payment(latest.current);
    if (next === latest.current) return;
    update(next); setNotice(""); setNow(Date.now());
    setRecoveryUnavailable(!await saveDesign20Draft(next));
    router.push("/");
  };
  const payConfirmedOnline = async () => {
    if (busy || committing.current || reviewing.current) return;
    const current = latest.current;
    const onlineAllowed = design20VisitPaymentMethods(doctor, current.selection.mode)?.includes("online") ?? true;
    const next = startDesign20ConfirmedPayment(current, authenticated.current, onlineAllowed);
    if (!next) return;
    reviewing.current = true; setBusy(true);
    const saved = await saveDesign20Draft(next);
    setRecoveryUnavailable(!saved);
    if (authenticated.current && latest.current.receipt?.ref === next.receipt?.ref) { update(next); setNotice(""); }
    setBusy(false); reviewing.current = false;
  };
  const keepHospitalPayment = () => {
    const current = latest.current;
    if (busy || committing.current || reviewing.current || !authenticated.current || current.receipt?.payment !== "hospital") return;
    update(keepConfirmedHospitalPayment(current)); setNotice("");
  };
  const applyDiscount = (code: string): boolean => {
    if (!authenticated.current || busy || committing.current || reviewing.current || latest.current.receipt || latest.current.stage === "payment") return false;
    const discountCode = code.trim() ? normalizeDesign20Coupon(code) : undefined;
    if (discountCode === null || (discountCode && !isDesign20CouponEligible(currentFee(latest.current), discountCode, latest.current.sponsorshipId))) return false;
    update({ ...latest.current, discountCode }); return true;
  };
  const applySponsorship = (id: SponsorshipId | null): boolean => {
    const current = latest.current;
    if (!authenticated.current || !current.selectedPatientId || busy || committing.current || reviewing.current || current.receipt || current.stage === "payment" || (id !== null && !isSponsorshipId(id))) return false;
    const next = reconcileCoupon({ ...current, sponsorshipId: id });
    update(next);
    setNotice(current.discountCode && !next.discountCode ? "The coupon no longer meets its minimum amount after this benefit. Choose another coupon." : "");
    return true;
  };
  const setUseHealthCredits = (enabled: boolean): boolean => {
    if (busy || committing.current || reviewing.current) return false;
    const next = design20HealthCreditDraft(latest.current, enabled, authenticated.current);
    if (!next) return false;
    update(next);
    return true;
  };
  const pay = async () => {
    if (busy || committing.current || reviewing.current || !authenticated.current || latest.current.stage !== "payment") return;
    if (latest.current.receipt) {
      const next = settleDesign20ConfirmedPayment(latest.current, paymentOutcome === "failure" ? "failed" : "success");
      if (next) await saveConfirmation(next);
      setPaymentOutcome("success");
      return;
    }
    if (!ready()) return;
    if (paymentOutcome === "failure") {
      await handleInterruptedPayment("failed");
    } else await finish(true);
  };
  const setPayment = (payment: PaymentChoice) => {
    if (busy || committing.current || reviewing.current || latest.current.receipt || !authenticated.current || (payment === "hospital" && latest.current.selection.mode !== "hospital")) return;
    update({ ...latest.current, payment });
  };
  const backToSlots = async () => {
    if (!loaded || busy || committing.current || reviewing.current || latest.current.receipt) return;
    reviewing.current = true; setBusy(true);
    const current = latest.current;
    const next: Design20Draft = { ...design20SummaryDraft(current), reservationSkipped: undefined, stage: current.identity && current.selectedPatientId ? "appointment" : "patient" };
    update(next); changePhase("slots"); setNotice("");
    const saved = await saveDesign20Draft(next);
    setRecoveryUnavailable(!saved);
    const sameAccount = latest.current.identity?.method === next.identity?.method && latest.current.identity?.value === next.identity?.value;
    if (!options.inline && sameAccount && sameSelection(latest.current.selection, next.selection)) {
      navigateBookingScreen("slots", () => router.replace(design20BackUrl(next, returnTo, bookingEntry.current), { scroll: false }));
    }
    setBusy(false); reviewing.current = false;
  };
  const startAgain = async () => {
    committing.current = false;
    const next: Design20Draft = { ...latest.current, stage: "patient", selectedPatientId: null, memberSelectionComplete: false, needsReplacementTime: undefined,
      selection: { ...latest.current.selection, time: "" }, receipt: null, failureHold: null, paymentRecovery: undefined, confirmedPaymentPending: undefined, confirmedRetryUntil: undefined, reservationSkipped: undefined, discountCode: undefined, sponsorshipId: undefined, useHealthCredits: undefined };
    await saveDesign20Draft(next); update(next); changePhase("slots"); setNotice("");
    if (!options.inline) router.push(design20InlineUrl(next, returnTo));
  };
  const finishLater = async () => { await saveDesign20Draft(latest.current); router.push(returnTo); };
  const expireFailureHold = () => {
    const current = latest.current;
    if (!current.failureHold) return;
    const duration = current.failureHold.expiresAt - current.failureHold.createdAt;
    const expiresAt = Date.now() - 1;
    update({ ...current, failureHold: { ...current.failureHold, createdAt: expiresAt - duration, expiresAt } }); setNow(Date.now());
  };
  const openMemberSelection = (step: "member" | "change-member" = "member") => {
    if (!loaded || busy) return;
    setMemberFeedback("");
    changePhase(authenticated.current ? step : "auth");
    setNotice("");
  };
  const finishMemberSelection = (feedback = "") => {
    setMemberFeedback(feedback);
    if (latest.current.selection.time && !validSlot()) return;
    returnToSlotPicker();
  };
  const memberPickerOpen = phase === "member" || phase === "change-member" || phase === "booking-member";
  const dismissMemberSelection = phase === "member" ? options.onCancelBooking : returnToSlotPicker;
  const setLoginOpen = (open: boolean) => {
    // Direct summary/confirmation links may need authentication before a valid
    // time can be recovered or edited.
    if (open && !options.inline && loaded) { changePhase("auth"); setNotice(""); }
    else if (open) continueBooking();
    // The shared dialog closes after its success callback. Do not undo the
    // member phase that onSignedIn has just opened.
    else if (currentPhase.current === "auth") returnToSlotPicker();
  };
  return { memberFeedback, openMemberSelection, memberPickerOpen, dismissMemberSelection, finishMemberSelection, draft, loaded, phase, isUserLoggedIn, loginOpen: phase === "auth", setLoginOpen, busy, now, notice, recoveryUnavailable, missingReceipt, returnTo,
    continueBooking, onSignedIn, go, backToSlots, selectPatient, addPatient, selectTime, saveAppointment, reviewAppointment, setPayment, submitReview, closePayment, skipPayment, applyDiscount, applySponsorship, setUseHealthCredits, pay,
    startAgain, finishLater, expireFailureHold, paymentOutcome, setPaymentOutcome, payConfirmedOnline, keepHospitalPayment, payAtHospitalAfterFailure,
    confirmedRetrySeconds: draft.confirmedRetryUntil ? Math.max(0, Math.ceil((draft.confirmedRetryUntil - now) / 1000)) : 0,
    expired: failureHoldExpired(draft.failureHold, draft.selection, now), seconds: remainingHoldSeconds(draft.failureHold, now) };
}
