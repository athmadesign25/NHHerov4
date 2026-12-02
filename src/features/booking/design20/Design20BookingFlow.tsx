"use client";

import { getAppointmentFee } from "@/features/booking/executiveSlots";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { duration } from "@/lib/motion";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { design17ProfileUrl } from "@/features/search/design17Profile";
import { getDesign20ProfileDoctor } from "@/features/search/design20Directory";
import { design20BookingEntryUrl } from "@/features/search/design20BookingEntry";
import type { BookingDoctorSummary } from "../types";
import LoginModal from "@/features/auth/LoginModal";
import RazorpayDemo from "./RazorpayDemo";
import PaymentRecoveryNotice from "./PaymentRecoveryNotice";
import PaymentReservation from "./PaymentReservation";
import { design20Pricing } from "./pricing";
import AppointmentConfirmation from "./AppointmentConfirmation";
import AppointmentConfirmation2 from "./confirmation2/AppointmentConfirmation2";
import AppointmentConfirmation3 from "./confirmation3/AppointmentConfirmation3";
import AppointmentConfirmation4 from "./confirmation4/AppointmentConfirmation4";
import AppointmentConfirmation5 from "./confirmation5/AppointmentConfirmation5";
import AppointmentConfirmation6 from "./confirmation6/AppointmentConfirmation6";
import AppointmentConfirmation7 from "./confirmation7/AppointmentConfirmation7";
import ConfirmationDesignSwitcher, { type ConfirmationDesign } from "./ConfirmationDesignSwitcher";
import useDesign20Booking from "./useDesign20Booking";
import { protectConfirmedBookingMember } from "./memberSelection";
import BookingSummary from "./BookingSummary";
import PreviousBookingSummary from "./previous/BookingSummary";
import BookingSummary4 from "./summary4/BookingSummary4";
import BookingSummary5 from "./summary5/BookingSummary5";
import summary5Styles from "./summary5/BookingSummary5.module.css";
import summary4Styles from "./summary4/BookingSummary4.module.css";
import BookingDesignSwitcher, { type BookingSummaryDesign } from "./BookingDesignSwitcher";
import styles from "../design17/Booking.module.css";
import summaryStyles from "./BookingSummary.module.css";
import previousSummaryStyles from "./previous/BookingSummary.module.css";
import confirmationStyles from "./AppointmentConfirmation.module.css";

export default function Design20BookingFlow({ doctor, confirmationRef }: { doctor: BookingDoctorSummary; confirmationRef?: string }) {
  const params = useSearchParams();
  const router = useRouter();
  const flow = useDesign20Booking(doctor, { returnTo: params.get("returnTo") ?? "/search/doctors?design=d21", confirmationRef });
  const { draft } = flow;
  const heading = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();
  const [loginDismissed, setLoginDismissed] = useState(false);
  const [editingSummary, setEditingSummary] = useState(false);
  const [memberReviewRequest, setMemberReviewRequest] = useState(0);
  const summaryDesign: BookingSummaryDesign = params.get("summaryDesign") === "1" ? 1 : params.get("summaryDesign") === "2" ? 2 : params.get("summaryDesign") === "3" ? 3 : params.get("summaryDesign") === "4" ? 4 : 5;
  const pageSummaryStyles = summaryDesign === 2 ? summaryStyles : previousSummaryStyles;
  const confirmationDesign: ConfirmationDesign = params.get("confirmationDesign") === "1" ? 1 : params.get("confirmationDesign") === "2" ? 2 : params.get("confirmationDesign") === "3" ? 3 : params.get("confirmationDesign") === "4" ? 4 : params.get("confirmationDesign") === "5" ? 5 : params.get("confirmationDesign") === "6" ? 6 : 7;
  const confirmed = Boolean(draft.receipt);
  const showConfirmation = confirmed && flow.isUserLoggedIn;
  const reserved = Boolean(draft.reservationSkipped && !draft.receipt && flow.isUserLoggedIn);
  useEffect(() => {
    if ((confirmed || reserved || summaryDesign === 5) && flow.isUserLoggedIn) return protectConfirmedBookingMember();
  }, [confirmed, reserved, summaryDesign, flow.isUserLoggedIn]);
  useEffect(() => { if (flow.loaded) heading.current?.focus({ preventScroll: true }); }, [flow.loaded, confirmed, flow.isUserLoggedIn]);
  const pricingSelection = draft.receipt?.selection ?? draft.selection;
  const listingDoctor = getDesign20ProfileDoctor(doctor.id, new URLSearchParams({ hospital: pricingSelection.hospital }));
  const baseDoctor = listingDoctor ? { ...doctor, name: listingDoctor.name, hospital: listingDoctor.hospital, fee: listingDoctor.fee } : doctor;
  const activeDoctor = { ...baseDoctor, fee: getAppointmentFee(baseDoctor.fee, pricingSelection) };
  const needsSlotSelection = flow.loaded && confirmationRef === undefined && !draft.receipt && !flow.missingReceipt && !draft.selection.time;
  const slotEntry = design20BookingEntryUrl({ ...doctor, hospital: draft.selection.hospital }, draft.selection.mode, draft.selection.date, flow.returnTo);
  useEffect(() => {
    if (needsSlotSelection) router.replace(slotEntry);
  }, [needsSlotSelection, router, slotEntry]);
  const pricing = design20Pricing(activeDoctor.fee, draft.discountCode, draft.sponsorshipId, draft.useHealthCredits);
  const profile = listingDoctor ? design17ProfileUrl(listingDoctor, draft.selection.mode, draft.selection.date, false, "d20", flow.returnTo) : flow.returnTo;
  const changeSummaryDesign = (design: BookingSummaryDesign) => {
    const url = new URL(window.location.href);
    url.searchParams.set("summaryDesign", String(design));
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  };
  const changeConfirmationDesign = (design: ConfirmationDesign) => {
    const url = new URL(window.location.href);
    url.searchParams.set("confirmationDesign", String(design));
    window.scrollTo({ top: 0, behavior: "instant" });
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  };
  return <div className={`${styles.page} ${summaryStyles.page} ${showConfirmation ? confirmationStyles.page : ""}`} data-design17-booking="d20" data-booking-confirmed={showConfirmation || undefined} data-confirmation-design={showConfirmation ? confirmationDesign : undefined}>
    <div className={`${styles.container} ${pageSummaryStyles.container} ${summaryDesign === 5 ? summary5Styles.container : ""}`}>
      {!showConfirmation && !reserved && <>{summaryDesign === 1 ? <Breadcrumbs theme="light" items={[{ label: "Home", href: "/" }, { label: "Doctors", href: flow.returnTo }, { label: doctor.name, href: profile }, { label: "Book appointment" }]} /> : summaryDesign === 2 && <nav className={summaryStyles.backNav} aria-label="Booking navigation">
        {confirmed || flow.missingReceipt ? <Link className={summaryStyles.back} href={flow.returnTo}><ArrowLeft size={16} aria-hidden />Back to doctors</Link>
          : <button type="button" className={summaryStyles.back} disabled={!flow.loaded || flow.busy} onClick={() => { void flow.backToSlots(); }}><ArrowLeft size={16} aria-hidden />Back</button>}
      </nav>}
        <header className={`${pageSummaryStyles.intro} ${summaryDesign === 4 ? summary4Styles.intro : summaryDesign === 5 ? summary5Styles.intro : ""} ${summaryDesign >= 3 ? previousSummaryStyles.introWithBack : ""}`}>
          {summaryDesign >= 3 && (confirmed || flow.missingReceipt
            ? <Link className={previousSummaryStyles.titleBack} href={flow.returnTo} aria-label="Back to doctors" title="Back to doctors"><ArrowLeft size={20} aria-hidden /></Link>
            : <button type="button" className={previousSummaryStyles.titleBack} aria-label={summaryDesign === 5 ? "Back to member selection" : "Go back"} title="Back" disabled={!flow.loaded || flow.busy || editingSummary} onClick={() => { if (summaryDesign === 5 && flow.isUserLoggedIn) setMemberReviewRequest(value => value + 1); else void flow.backToSlots(); }}><ArrowLeft size={20} aria-hidden /></button>)}
          <div><h1 ref={heading} tabIndex={-1} className={summaryStyles.headingSweepAnchor}>{flow.missingReceipt ? "Booking details unavailable" : confirmed ? "Sign in to view your appointment" : "Complete your booking"}{!flow.missingReceipt && !confirmed && <span className={summaryStyles.headingSweep} aria-hidden="true"><TextSweepEffect words={["Complete your booking"]} sweepMs={duration.slowest * 2000} active={flow.loaded && !reducedMotion} sweepColor="var(--color-primary)" finalColor="var(--d7-text)" /></span>}</h1>{!flow.missingReceipt && !confirmed && <p>{summaryDesign === 5 ? "Review your appointment and complete your booking." : "Choose a member and review your appointment."}</p>}</div></header></>}
      {!flow.loaded || needsSlotSelection ? <p className={styles.loading} role="status">{needsSlotSelection ? "Opening available times…" : "Preparing your appointment…"}</p>
        : flow.missingReceipt ? <section className={styles.panel}><h2>We couldn’t find this booking</h2><p className={styles.muted}>Return to the doctor list to choose an appointment.</p><Link href={flow.returnTo} className={styles.primary}>Find a doctor</Link></section>
        : !flow.isUserLoggedIn ? <section className={styles.panel}><h2>Sign in to continue</h2><p className={styles.muted}>{confirmed ? "Sign in to view your confirmed appointment." : "Your appointment choices are saved. Sign in to select a member."}</p><button type="button" className={styles.primary} onClick={() => { setLoginDismissed(false); flow.setLoginOpen(true); }}>Sign in</button></section>
        : <div className={`${styles.layout} ${styles.reviewLayout}`}><div className={styles.main}>
          {flow.notice && <p className={styles.notice} role="status">{flow.notice}</p>}
          {draft.paymentRecovery && !reserved && draft.stage !== "payment" && !draft.receipt && <PaymentRecoveryNotice status={draft.paymentRecovery} expired={flow.expired} covered={pricing.amounts.total === 0} />}
          {reserved && <PaymentReservation seconds={flow.seconds} expired={flow.expired} doctor={activeDoctor} member={draft.patients.find(entry => entry.id === draft.selectedPatientId)} selection={draft.selection} total={pricing.total} busy={flow.busy} onRetry={() => { void flow.submitReview("online"); }} onChooseSlot={() => { void flow.backToSlots(); }} />}
          {!draft.receipt && !reserved && (summaryDesign === 5 ? <BookingSummary5 doctor={activeDoctor} flow={flow} memberReviewRequest={memberReviewRequest} onEditingChange={setEditingSummary} /> : summaryDesign === 4 ? <BookingSummary4 doctor={activeDoctor} flow={flow} onEditingChange={setEditingSummary} /> : summaryDesign === 2 ? <BookingSummary doctor={activeDoctor} flow={flow} onEditingChange={setEditingSummary} /> : <PreviousBookingSummary doctor={activeDoctor} flow={flow} onEditingChange={setEditingSummary} doctorPlacement={summaryDesign === 3 ? "appointment" : "header"} />)}
          {draft.stage === "payment" && <RazorpayDemo fee={pricing.total} busy={flow.busy} expired={flow.expired} onPay={() => { void flow.pay(); }} onClose={flow.closePayment} />}
          {draft.receipt && (confirmationDesign === 1 ? <AppointmentConfirmation doctor={activeDoctor} draft={draft} pricing={pricing} headingRef={heading} /> : confirmationDesign === 2 ? <AppointmentConfirmation2 doctor={activeDoctor} draft={draft} pricing={pricing} headingRef={heading} /> : confirmationDesign === 3 ? <AppointmentConfirmation3 doctor={activeDoctor} draft={draft} pricing={pricing} headingRef={heading} /> : confirmationDesign === 4 ? <AppointmentConfirmation4 doctor={activeDoctor} draft={draft} pricing={pricing} headingRef={heading} /> : confirmationDesign === 5 ? <AppointmentConfirmation5 doctor={activeDoctor} draft={draft} pricing={pricing} headingRef={heading} /> : confirmationDesign === 6 ? <AppointmentConfirmation6 doctor={activeDoctor} draft={draft} pricing={pricing} headingRef={heading} /> : <AppointmentConfirmation7 key={draft.receipt.ref} doctor={activeDoctor} draft={draft} pricing={pricing} headingRef={heading} />)}
        </div></div>}
      {process.env.NODE_ENV === "development" && flow.isUserLoggedIn && !draft.receipt && <details className={styles.developer}><summary>Development tools</summary><label>Next payment result<select value={flow.paymentOutcome} onChange={event => flow.setPaymentOutcome(event.target.value as "success" | "failure")}><option value="success">Successful</option><option value="failure">Failed</option></select></label>{draft.failureHold && <button type="button" className={styles.textButton} onClick={flow.expireFailureHold}>Expire failed-payment reservation</button>}</details>}
    </div>
    {flow.loaded && flow.isUserLoggedIn && !draft.receipt && !reserved && !needsSlotSelection && !flow.missingReceipt && draft.stage !== "payment" && <BookingDesignSwitcher active={summaryDesign} disabled={flow.busy || editingSummary} onChange={changeSummaryDesign} />}
    {flow.loaded && showConfirmation && !flow.missingReceipt && <ConfirmationDesignSwitcher active={confirmationDesign} onChange={changeConfirmationDesign} />}
    <LoginModal previewOtp isOpen={flow.loaded && !needsSlotSelection && !flow.isUserLoggedIn && !flow.missingReceipt && (flow.loginOpen || !loginDismissed)} onClose={() => { setLoginDismissed(true); flow.setLoginOpen(false); }} onLoginSuccess={() => flow.onSignedIn()} manageFocus />
  </div>;
}
