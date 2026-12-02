"use client";

import { useId, useState } from "react";
import { Check, ShieldCheck } from "lucide-react";
import type { PaymentChoice } from "../../design7/model";
import type { BookingDoctorSummary, ConsultationType } from "../../types";
import type { design20Pricing } from "../pricing";
import BookingAmount from "../previous/BookingAmount";
import { summaryPaymentActions } from "./presentation";
import styles from "./BookingSummary5.module.css";

export default function PaymentDetails({ pricing, mode, allowed, disabled, busy, feedback, recovery, onSubmit, onSkip }: {
  pricing: ReturnType<typeof design20Pricing>;
  mode: ConsultationType;
  allowed: BookingDoctorSummary["paymentMethods"];
  disabled: boolean;
  busy: boolean;
  feedback?: string;
  recovery: boolean;
  onSubmit: (payment: PaymentChoice) => void;
  onSkip: () => void;
}) {
  const id = useId();
  const [submitting, setSubmitting] = useState<PaymentChoice>();
  const covered = pricing.minorUnits.total === 0;
  const actions = summaryPaymentActions(pricing.minorUnits.total, mode, allowed, recovery);
  const coveredBy = [pricing.hasSponsorship ? pricing.sponsorship?.label : null, pricing.hasCoupon ? "coupon savings" : null, pricing.hasHealthCredits ? "health credits" : null].filter(Boolean).join(" + ");
  return <section className={styles.paymentDetails} aria-labelledby={`${id}-heading`}>
    <h2 id={`${id}-heading`}>Payment details</h2>
    <dl className={styles.breakdown}>
      <div><dt>Consultation fee</dt><dd>{pricing.base}</dd></div>
      {pricing.hasSponsorship && <div className={styles.saving}><dt>{pricing.sponsorship?.label} benefit</dt><dd>−{pricing.sponsorshipDiscount}</dd></div>}
      {pricing.hasCoupon && <div className={styles.saving}><dt>Coupon savings</dt><dd>−{pricing.couponDiscount}</dd></div>}
      {pricing.hasHealthCredits && <div className={styles.saving}><dt>Health credits</dt><dd>−{pricing.healthCreditsDiscount}</dd></div>}
      <div className={styles.total}><dt>{covered ? "Amount due" : "Total payable"}</dt><dd><BookingAmount value={covered ? "Fully covered" : pricing.total} animated /></dd></div>
    </dl>
    {covered ? <p className={styles.covered}><ShieldCheck size={18} aria-hidden /><span>{coveredBy ? `Covered by ${coveredBy}.` : "No payment required."}</span></p>
      : pricing.hasDiscount && <p className={styles.covered}><Check size={16} aria-hidden />You save {pricing.discount} on this booking</p>}
    <span className={styles.srOnly} role="status" aria-live="polite">{covered ? "Fully covered. No payment required." : `Total payable ${pricing.total}`}</span>
    <div className={styles.actions} aria-label="Complete booking">
      {(feedback || !actions.length) && <p id={`${id}-feedback`} className={styles.feedback} role="status">{feedback ?? "No payment method is currently available for this appointment."}</p>}
      {actions.map((action, index) => <button key={action.payment} type="button" className={index === 0 ? styles.primary : styles.secondary} disabled={disabled || busy} aria-describedby={feedback ? `${id}-feedback` : undefined} onClick={() => { setSubmitting(action.payment); onSubmit(action.payment); }}>
        {busy && submitting === action.payment ? covered || action.payment === "hospital" ? "Booking…" : "Preparing payment…" : action.label}
      </button>)}
      {recovery && !covered && <button type="button" className={styles.textAction} disabled={disabled || busy} onClick={onSkip}>Skip for now</button>}
    </div>
  </section>;
}
