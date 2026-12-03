"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import type { PaymentChoice } from "../../design7/model";
import type { BookingDoctorSummary, ConsultationType } from "../../types";
import useMobileBookingSheet from "../../components/useMobileBookingSheet";
import type { design20Pricing } from "../pricing";
import BookingAmount from "../previous/BookingAmount";
import { summaryPaymentActions } from "./presentation";
import sharedStyles from "../previous/BookingSummary.module.css";
import styles from "./BookingSummary5.module.css";
import paymentStyles from "./PaymentDetails.module.css";

export default function PaymentDetails({ pricing, mode, allowed, disabled, busy, feedback, recovery, obscured = false, onSubmit, onSkip }: {
  pricing: ReturnType<typeof design20Pricing>;
  mode: ConsultationType;
  allowed: BookingDoctorSummary["paymentMethods"];
  disabled: boolean;
  busy: boolean;
  feedback?: string;
  recovery: boolean;
  obscured?: boolean;
  onSubmit: (payment: PaymentChoice) => void;
  onSkip: () => void;
}) {
  const id = useId();
  const reduced = useReducedMotion();
  const mobile = useMobileBookingSheet();
  const reserve = useRef<HTMLDivElement>(null);
  const footer = useRef<HTMLDivElement>(null);
  const [submitting, setSubmitting] = useState<PaymentChoice>();
  const covered = pricing.minorUnits.total === 0;
  const actions = summaryPaymentActions(pricing.minorUnits.total, mode, allowed, recovery);
  const displayedActions = [...actions].reverse();
  const coveredBy = [pricing.hasSponsorship ? pricing.sponsorship?.label : null, pricing.hasCoupon ? "coupon savings" : null, pricing.hasHealthCredits ? "health credits" : null].filter(Boolean).join(" + ");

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
    <h2 id={`${id}-heading`}>Payment details</h2>
    <dl className={styles.breakdown}>
      <div><dt>Consultation fee</dt><dd>{pricing.base}</dd></div>
      {pricing.hasSponsorship && <div className={styles.saving}><dt>{pricing.sponsorship?.label} benefit</dt><dd>−{pricing.sponsorshipDiscount}</dd></div>}
      {pricing.hasCoupon && <div className={styles.saving}><dt>Coupon savings</dt><dd>−{pricing.couponDiscount}</dd></div>}
      {pricing.hasHealthCredits && <div className={styles.saving}><dt>Health credits</dt><dd>−{pricing.healthCreditsDiscount}</dd></div>}
      <div className={styles.total}><dt>{covered ? "Amount due" : "Total payable"}</dt><dd><BookingAmount value={covered ? "Fully covered" : pricing.total} animated /></dd></div>
    </dl>
    {covered ? <p className={styles.covered}><ShieldCheck size={18} aria-hidden /><span>{coveredBy ? `Covered by ${coveredBy}.` : "No payment required."}</span></p>
      : <div className={sharedStyles.savingsFeedback} data-summary-savings>
        <AnimatePresence initial={false} mode="popLayout">
          {pricing.hasDiscount && <motion.div
            key="savings"
            layout={reduced ? false : "position"}
            className={sharedStyles.savingsStrip}
            aria-hidden="true"
            initial={{ opacity: 0, y: reduced ? 0 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : 2 }}
            transition={{ duration: reduced ? 0 : duration.emphasis, ease: ease.out }}
          >
            <span>You save <span className={sharedStyles.savingsValue}>
              <AnimatePresence initial={false}>
                <motion.strong
                  key={pricing.discount}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : duration.base }}
                >{pricing.discount}</motion.strong>
              </AnimatePresence>
            </span> on this booking</span>
            <span key={`${pricing.coupon?.code}-${pricing.sponsorship?.id}-${pricing.healthCreditsUsed}-${pricing.discount}`} className={sharedStyles.savingsShimmer} />
          </motion.div>}
        </AnimatePresence>
      </div>}
    <span className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">{covered ? "Fully covered. No payment required." : pricing.hasDiscount ? `You save ${pricing.discount}. Total payable ${pricing.total}.` : `Total payable ${pricing.total}`}</span>
    <div ref={reserve} className={paymentStyles.reserve} data-docked={mobile || undefined}>
      {mobile ? createPortal(paymentActions, document.body) : paymentActions}
    </div>
  </section>;
}
