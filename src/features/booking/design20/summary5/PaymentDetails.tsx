"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { PaymentChoice } from "../../design7/model";
import type { BookingDoctorSummary, ConsultationType } from "../../types";
import useMobileBookingSheet from "../../components/useMobileBookingSheet";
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
  const reserve = useRef<HTMLDivElement>(null);
  const footer = useRef<HTMLDivElement>(null);
  const [submitting, setSubmitting] = useState<PaymentChoice>();
  const covered = pricing.minorUnits.total === 0;
  const actions = summaryPaymentActions(pricing.minorUnits.total, mode, allowed, recovery);
  const displayedActions = [...actions].reverse();

  useLayoutEffect(() => {
    if (!mobile || !reserve.current || !footer.current) return;
    const space = reserve.current;
    const dock = footer.current;
    const measure = () => space.style.setProperty("--summary-payment-height", `${dock.offsetHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(dock);
    return () => {
      observer.disconnect();
      space.style.removeProperty("--summary-payment-height");
    };
  }, [mobile]);

  const paymentActions = <div ref={footer} className={paymentStyles.footer} role="region" aria-label="Complete booking" data-docked={mobile || undefined} data-obscured={mobile && obscured || undefined} inert={mobile && obscured} aria-hidden={mobile && obscured || undefined}>
    <div className={`${styles.actions} ${paymentStyles.actions}`}>
      {mobile && <div className={paymentStyles.amount}><span>{covered ? "No payment required" : "Total payable"}</span><strong>{covered ? "Fully covered" : pricing.total}</strong></div>}
      {(feedback || !actions.length) && <p id={`${id}-feedback`} className={styles.feedback} role="status">{feedback ?? "No payment method is currently available for this appointment."}</p>}
      {!!actions.length && <div className={paymentStyles.choices}>
        {displayedActions.map(action => <button key={action.payment} type="button" className={action.payment === actions[0]?.payment ? styles.primary : styles.secondary} disabled={disabled || busy} aria-describedby={feedback ? `${id}-feedback` : undefined} onClick={() => { setSubmitting(action.payment); onSubmit(action.payment); }}>
          {busy && submitting === action.payment ? covered || action.payment === "hospital" ? "Booking…" : "Preparing payment…" : action.label}
        </button>)}
      </div>}
      {recovery && !covered && <button type="button" className={styles.textAction} disabled={disabled || busy} onClick={onSkip}>Skip for now</button>}
    </div>
  </div>;

  return <section className={styles.paymentDetails} aria-labelledby={`${id}-heading`}>
    <MemberSuccessToast message={memberFeedback} onDismiss={onDismissMemberFeedback} dockRef={footer} docked={mobile} />
    <h2 id={`${id}-heading`}>Payment details</h2>
    <BookingReceipt pricing={pricing} />
    <span className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">{covered ? "Fully covered. No payment required." : pricing.hasDiscount ? `You save ${pricing.discount}. Total payable ${pricing.total}.` : `Total payable ${pricing.total}`}</span>
    <div ref={reserve} className={paymentStyles.reserve} data-docked={mobile || undefined}>
      {mobile ? createPortal(paymentActions, document.body) : paymentActions}
    </div>
  </section>;
}
