"use client";

import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import { design20AppointmentDoctor, design20BackUrl, design20RegistrationDue } from "./model";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { useRouter, useSearchParams } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getDesign20ProfileDoctor } from "@/features/search/design20Directory";
import { design20BookingEntryUrl } from "@/features/search/design20BookingEntry";
import type { BookingDoctorSummary } from "../types";
import { bookingScreenReady } from "../shared/bookingScreenMotion";
import LoginModal from "@/features/auth/LoginModal";
import RazorpayDemo from "./RazorpayDemo";
import PaymentRecoveryNotice from "./PaymentRecoveryNotice";
import { design20Pricing } from "./pricing";
import AppointmentConfirmation8 from "./confirmation8/AppointmentConfirmation8";
import useDesign20Booking from "./useDesign20Booking";
import { protectConfirmedBookingMember } from "./memberSelection";
import BookingSummary5 from "./summary5/BookingSummary5";
import summary5Styles from "./summary5/BookingSummary5.module.css";
import styles from "../design17/Booking.module.css";
import pageStyles from "./BookingPage.module.css";
import summaryStyles from "./BookingSummary.module.css";
import confirmationStyles from "./AppointmentConfirmation.module.css";

export default function Design20BookingFlow({ doctor, confirmationRef }: { doctor: BookingDoctorSummary; confirmationRef?: string }) {
  const params = useSearchParams();
  const router = useRouter();
  const flow = useDesign20Booking(doctor, { returnTo: params.get("returnTo") ?? "/search/doctors?design=d21", confirmationRef });
  const { draft } = flow;
  const page = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();
  const [loginDismissed, setLoginDismissed] = useState(false);
  const memberReviewRequest = 0;
  const confirmed = Boolean(draft.receipt);
  const summaryTitle = flow.missingReceipt ? "Booking details unavailable" : confirmed ? "Sign in to view your appointment" : "Complete your booking";
  const showConfirmation = confirmed && flow.isUserLoggedIn;
  const reserved = Boolean(draft.reservationSkipped && !draft.receipt && flow.isUserLoggedIn);
  const pendingOutcome = Boolean(!draft.receipt && flow.isUserLoggedIn && draft.failureHold && (draft.paymentRecovery || reserved));
  const outcome = showConfirmation ? "confirmed" : pendingOutcome ? flow.expired ? "expired" : draft.paymentRecovery ?? "cancelled" : undefined;
  useEffect(() => {
    if ((confirmed || reserved) && flow.isUserLoggedIn) return protectConfirmedBookingMember();
  }, [confirmed, reserved, flow.isUserLoggedIn]);
  useEffect(() => { if (flow.loaded) heading.current?.focus({ preventScroll: true }); }, [flow.loaded, confirmed, flow.isUserLoggedIn]);
  const pricingSelection = draft.receipt?.selection ?? draft.selection;
  const listingDoctor = getDesign20ProfileDoctor(doctor.id, new URLSearchParams({ hospital: pricingSelection.hospital }));
  const activeDoctor = design20AppointmentDoctor(doctor, pricingSelection, listingDoctor);
  const needsSlotSelection = flow.loaded && confirmationRef === undefined && !draft.receipt && !flow.missingReceipt && !draft.selection.time;
  const lastScreen = useRef<"summary" | "outcome" | null>(null);
  useLayoutEffect(() => {
    if (!flow.loaded || needsSlotSelection) return;
    // A saved confirmation is rendered once locally and once on its receipt URL.
    // Release the route snapshot only after the destination owns the receipt.
    if (showConfirmation && confirmationRef === undefined && !flow.recoveryUnavailable) return;
    const screen = outcome ? "outcome" : "summary";
    if (lastScreen.current === screen) return;
    lastScreen.current = screen;
    bookingScreenReady(screen, page.current);
  }, [flow.loaded, needsSlotSelection, showConfirmation, confirmationRef, flow.recoveryUnavailable, outcome]);
  const slotEntry = draft.needsReplacementTime ? design20BackUrl(draft, flow.returnTo, params.get("bookingEntry"))
    : design20BookingEntryUrl({ ...doctor, hospital: draft.selection.hospital }, draft.selection.mode, draft.selection.date, flow.returnTo, draft.selection.specialty);
  useEffect(() => {
    if (needsSlotSelection) router.replace(slotEntry);
  }, [needsSlotSelection, router, slotEntry]);
  const pricing = design20Pricing(activeDoctor.fee, draft.discountCode, draft.sponsorshipId, draft.useHealthCredits, design20RegistrationDue(draft));
  return <div ref={page} className={`${styles.page} ${pageStyles.page} ${summaryStyles.page} ${summary5Styles.page} ${showConfirmation || pendingOutcome ? confirmationStyles.page : ""}`} data-design17-booking="d20" data-booking-confirmed={showConfirmation || undefined} data-booking-outcome={outcome} data-confirmation-design={showConfirmation || pendingOutcome ? 8 : undefined}>
    <div className={`${styles.container} ${pageStyles.container} ${summary5Styles.container}`}>
      {flow.loaded && !needsSlotSelection && !showConfirmation && !pendingOutcome && <header className={summary5Styles.intro}>
          <Breadcrumbs theme="light" placement="page-heading" items={[
            { label: "Home", href: "/" },
            { label: "Book an appointment", href: flow.returnTo },
            { label: "Booking summary" },
          ]} />
          <div>
            <h1 ref={heading} tabIndex={-1} className={summaryStyles.headingSweepAnchor}>
              {!reducedMotion && !flow.missingReceipt && !confirmed
                ? <TextSweepEffect words={[summaryTitle]} sweepMs={1200} delayMs={80} finalColor="var(--d7-text)" />
                : summaryTitle}
            </h1>
            {!flow.missingReceipt && !confirmed && <p>Review your appointment and complete your booking.</p>}
          </div>
      </header>}
      {!flow.loaded || needsSlotSelection ? <p className={styles.loading} role="status">{needsSlotSelection ? "Opening available times…" : "Preparing your appointment…"}</p>
        : flow.missingReceipt ? <section className={styles.panel}><h2>We couldn’t find this booking</h2><p className={styles.muted}>Return to the doctor list to choose an appointment.</p><Link href={flow.returnTo} className={styles.primary}>Find a doctor</Link></section>
        : !flow.isUserLoggedIn ? <section className={styles.panel}><h2>Sign in to continue</h2><p className={styles.muted}>{confirmed ? "Sign in to view your confirmed appointment." : "Your appointment choices are saved. Sign in to select a member."}</p><button type="button" className={styles.primary} onClick={() => { setLoginDismissed(false); flow.setLoginOpen(true); }}>Sign in</button></section>
        : <div className={`${styles.layout} ${styles.reviewLayout}`}><div className={styles.main}>
          {flow.notice && <p className={styles.notice} role="status">{flow.notice}</p>}
          {draft.paymentRecovery && !pendingOutcome && draft.stage !== "payment" && !draft.receipt && <PaymentRecoveryNotice status={draft.paymentRecovery} expired={flow.expired} covered={pricing.amounts.total === 0} />}
          {pendingOutcome && <AppointmentConfirmation8 doctor={activeDoctor} draft={draft} pricing={pricing} headingRef={heading}
            recovery={{ status: draft.paymentRecovery ?? "cancelled", seconds: flow.seconds, expired: flow.expired, busy: flow.busy,
              allowHospitalPayment: draft.selection.mode === "hospital" && (activeDoctor.paymentMethods ?? ["online", "hospital"]).includes("hospital"),
              onRetry: () => { void flow.submitReview("online"); }, onPayAtHospital: () => { void flow.payAtHospitalAfterFailure(); },
              onChooseSlot: () => { void flow.backToSlots(); }, onBookAgain: () => { void flow.backToSlots(); } }} />}
          {!draft.receipt && !pendingOutcome && <BookingSummary5 doctor={activeDoctor} flow={flow} memberReviewRequest={memberReviewRequest} />}
          {draft.stage === "payment" && <RazorpayDemo fee={pricing.total} busy={flow.busy} expired={flow.expired} onPay={() => { void flow.pay(); }} onClose={flow.closePayment} />}
          {draft.receipt && <AppointmentConfirmation8 key={draft.receipt.ref} doctor={activeDoctor} draft={draft} pricing={pricing} headingRef={heading} busy={flow.busy} onPayOnline={flow.payConfirmedOnline} onPayAtHospital={flow.keepHospitalPayment} />}
        </div></div>}
      {process.env.NODE_ENV === "development" && flow.isUserLoggedIn && !draft.receipt && <details className={styles.developer}><summary>Development tools</summary><label>Next payment result<select value={flow.paymentOutcome} onChange={event => flow.setPaymentOutcome(event.target.value as "success" | "failure")}><option value="success">Successful</option><option value="failure">Failed</option></select></label>{draft.failureHold && <button type="button" className={styles.textButton} onClick={flow.expireFailureHold}><BookingActionLabel>Expire slot hold</BookingActionLabel></button>}</details>}
    </div>
    <LoginModal previewOtp isOpen={flow.loaded && !needsSlotSelection && !flow.isUserLoggedIn && !flow.missingReceipt && (flow.loginOpen || !loginDismissed)} onClose={() => { setLoginDismissed(true); flow.setLoginOpen(false); }} onLoginSuccess={identity => flow.onSignedIn(identity)} manageFocus />
  </div>;
}
