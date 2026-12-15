"use client";

import { useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import BookingAmount from "../previous/BookingAmount";
import type { PaymentChoice } from "../../design7/model";
import type { BookingDoctorSummary, ConsultationType } from "../../types";
import BookingActionDock from "../../shared/BookingActionDock";
import type { design20Pricing } from "../pricing";
import BookingReceipt from "./BookingReceipt";
import MemberSuccessToast from "./MemberSuccessToast";
import { summaryPaymentActions } from "./presentation";
import styles from "./BookingSummary5.module.css";
import paymentStyles from "./PaymentDetails.module.css";

export default function PaymentDetails({ pricing, mode, allowed, disabled, busy, feedback, memberFeedback, onDismissMemberFeedback, recovery, obscured = false, onSubmit }: {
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
}) {
  const id = useId();
  const reduced = useReducedMotion();
  const [docked, setDocked] = useState(false);
  const footer = useRef<HTMLDivElement>(null);
  const [submitting, setSubmitting] = useState<PaymentChoice>();
  const covered = pricing.minorUnits.total === 0;
  const actions = summaryPaymentActions(pricing.minorUnits.total, mode, allowed, recovery);
  const displayedActions = [...actions].reverse();

  const paymentActions = (placement: "inline" | "docked") => <div className={paymentStyles.controls}>
      {(feedback || !actions.length) && <p id={`${id}-${placement}-feedback`} className={styles.feedback} role="status">{feedback ?? "No payment method is currently available for this appointment."}</p>}
      {!!actions.length && <div className={paymentStyles.choices}>
        {displayedActions.map(action => <button key={action.payment} type="button"
          data-primary={action.payment === actions[0]?.payment || undefined}
          className={action.payment === actions[0]?.payment ? styles.primary : styles.secondary} disabled={disabled || busy}
          aria-describedby={feedback ? `${id}-${placement}-feedback` : undefined} onClick={() => { setSubmitting(action.payment); onSubmit(action.payment); }}>
          {busy && submitting === action.payment ? covered || action.payment === "hospital" ? "Booking…" : "Preparing payment…" : action.label}
        </button>)}
      </div>}
  </div>;

  return <section className={styles.paymentDetails} aria-labelledby={`${id}-heading`}>
    <MemberSuccessToast message={memberFeedback} onDismiss={onDismissMemberFeedback} dockRef={footer} docked={docked} />
    <motion.h2 layout={reduced ? false : "position"} id={`${id}-heading`}>Payment details</motion.h2>
    <BookingReceipt pricing={pricing} headingId={`${id}-heading`} showHeading={false} highlightSavings={!obscured} />
    <BookingActionDock label="Complete booking" dockRef={footer} onDockChange={setDocked} obscured={obscured}
      context={covered ? "No payment required" : "Total payable"} value={covered ? undefined : pricing.total}>
      {placement => <div className={paymentStyles.footer}>
        <div className={paymentStyles.amount}>
          <span>{covered ? "No payment required" : "Total payable"}</span>
          <strong><BookingAmount value={covered ? "Fully covered" : pricing.total} animated /></strong>
        </div>
        {paymentActions(placement)}
      </div>}
    </BookingActionDock>
    <span className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">{covered ? "Fully covered. No payment required." : pricing.hasDiscount ? `You save ${pricing.discount}. Total payable ${pricing.total}.` : `Total payable ${pricing.total}`}</span>
  </section>;
}
