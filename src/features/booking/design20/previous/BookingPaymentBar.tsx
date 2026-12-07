"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import { summaryPaymentActions } from "../summary5/presentation";
import type { PaymentChoice } from "../../design7/model";
import type { design20Pricing } from "../pricing";
import BookingAmount from "./BookingAmount";
import styles from "../../shared/BookingDockSurface.module.css";

type Props = {
  pricing: ReturnType<typeof design20Pricing>;
  hospitalVisit: boolean;
  allowed?: readonly PaymentChoice[];
  disabled: boolean;
  busy: boolean;
  feedback?: string;
  paymentRecovery?: boolean;
  skipDisabled?: boolean;
  onSkip?: () => void;
  enhanced?: boolean;
  onSubmit: (payment: PaymentChoice) => void;
};

export default function BookingPaymentBar({ pricing, hospitalVisit, allowed, disabled, busy, feedback, enhanced = false, paymentRecovery = false, skipDisabled = false, onSkip, onSubmit }: Props) {
  const [submitting, setSubmitting] = useState<PaymentChoice | null>(null);
  const reduced = useReducedMotion();
  const layout = { duration: reduced ? 0 : .32, ease: [.22, 1, .36, 1] as const };
  const covered = pricing.amounts.total === 0;
  const actions = summaryPaymentActions(pricing.minorUnits.total, hospitalVisit ? "hospital" : "video", allowed, paymentRecovery);
  const submit = (payment: PaymentChoice) => { setSubmitting(payment); onSubmit(payment); };
  return <div className={styles.reserve}>
    <motion.section layout={!reduced} initial={enhanced && !reduced ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : duration.emphasis, ease: ease.out, layout }} className={styles.bar} data-enhanced={enhanced || undefined} data-feedback={Boolean(feedback)} aria-label="Complete booking">
      <motion.div layout={reduced ? false : "position"} transition={{ layout }} className={styles.amount}><span>Total payable</span><strong><BookingAmount value={pricing.total} animated={enhanced} /></strong>{covered && <small>Covered by your benefits</small>}</motion.div>
      <motion.div layout={reduced ? false : "position"} transition={{ layout }} className={styles.actions}>
        {paymentRecovery && !covered && onSkip && <button className={`${styles.submit} ${styles.secondary}`} type="button" disabled={skipDisabled || busy} onClick={onSkip}>Skip</button>}
        {[...actions].reverse().map(action => <button key={action.payment} className={action.payment === actions[0].payment ? styles.submit : `${styles.submit} ${styles.secondary}`} type="button" disabled={disabled || busy} onClick={() => submit(action.payment)}>
          {busy && submitting === action.payment ? action.payment === "hospital" ? "Confirming…" : "Preparing…" : covered ? "Confirm appointment" : action.label}
        </button>)}
      </motion.div>
      <AnimatePresence initial={false} mode="popLayout">{feedback && <motion.p key="feedback" layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .16, layout }} className={styles.feedback} role="status">{feedback}</motion.p>}</AnimatePresence>
    </motion.section>
  </div>;
}
