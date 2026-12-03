"use client";

import { useId, useRef, useState } from "react";
import type { PaymentChoice } from "../../design7/model";
import type { BookingDoctorSummary, ConsultationType } from "../../types";
import useMobileBookingSheet from "../../components/useMobileBookingSheet";
import BookingActionDock from "../../shared/BookingActionDock";
import type { design20Pricing } from "../pricing";
import BookingReceipt from "./BookingReceipt";
import MemberSuccessToast from "./MemberSuccessToast";
import { summaryPaymentActions } from "./presentation";
import styles from "./BookingSummary5.module.css";
import paymentStyles from "./PaymentDetails.module.css";

export default function PaymentDetails({ pricing, mode, allowed, disabled, busy, feedback, memberFeedback, onDismissMemberFeedback, recovery, obscured = false, onSubmit, onSkip }: {
  pricing: ReturnType<typeof design20Pricing>;
  mode: ConsultationType;
  allowed: BookingDoctorSummary["paymentMethods"];
  disabled: boolean;
  busy: boolean;
  feedback?: string;
  memberFeedback: string;
  onDismissMemberFeedback: () => void;
  recovery: boolean;
  obscured?: boolean;
  onSubmit: (payment: PaymentChoice) => void;
  onSkip: () => void;
}) {
  const id = useId();
  const mobile = useMobileBookingSheet();
  const footer = useRef<HTMLDivElement>(null);
  const [submitting, setSubmitting] = useState<PaymentChoice>();
  const covered = pricing.minorUnits.total === 0;
  const actions = summaryPaymentActions(pricing.minorUnits.total, mode, allowed, recovery);
  const displayedActions = [...actions].reverse();

  const paymentActions = <div className={`${styles.actions} ${paymentStyles.actions}`}>
      {mobile && <div className={paymentStyles.amount}><span>{covered ? "No payment required" : "Total payable"}</span><strong>{covered ? "Fully covered" : pricing.total}</strong></div>}
      {(feedback || !actions.length) && <p id={`${id}-feedback`} className={styles.feedback} role="status">{feedback ?? "No payment method is currently available for this appointment."}</p>}
      {!!actions.length && <div className={paymentStyles.choices}>
        {recovery && !covered && <button type="button" className={styles.secondary} disabled={disabled || busy} onClick={onSkip}>Skip</button>}
        {displayedActions.map(action => <button key={action.payment} type="button" className={action.payment === actions[0]?.payment ? styles.primary : styles.secondary} disabled={disabled || busy} aria-describedby={feedback ? `${id}-feedback` : undefined} onClick={() => { setSubmitting(action.payment); onSubmit(action.payment); }}>
          {busy && submitting === action.payment ? covered || action.payment === "hospital" ? "Booking…" : "Preparing payment…" : action.label}
        </button>)}
      </div>}
  </div>;

  return <section className={styles.paymentDetails} aria-labelledby={`${id}-heading`}>
    <MemberSuccessToast message={memberFeedback} onDismiss={onDismissMemberFeedback} dockRef={footer} docked={mobile} />
    <h2 id={`${id}-heading`}>Payment details</h2>
    <BookingReceipt pricing={pricing} headingId={`${id}-heading`} showHeading={false} />
    <span className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">{covered ? "Fully covered. No payment required." : pricing.hasDiscount ? `You save ${pricing.discount}. Total payable ${pricing.total}.` : `Total payable ${pricing.total}`}</span>
    <BookingActionDock label="Complete booking" obscured={obscured} dockRef={footer}>{paymentActions}</BookingActionDock>
  </section>;
}
