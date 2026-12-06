"use client";

import { useEffect, type RefObject } from "react";
import { Clock3 } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import PaymentCountdown from "./PaymentCountdown";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { duration, ease } from "@/lib/motion";
import styles from "./AppointmentConfirmation8.module.css";

export type BookingOutcome = "confirmed" | "failed" | "cancelled" | "reserved" | "expired";

const copy: Record<BookingOutcome, { title: string; description: string }> = {
  confirmed: { title: "Appointment confirmed", description: "We've sent the details to your registered email and phone number." },
  failed: { title: "Your appointment is reserved", description: "Complete payment to confirm your appointment." },
  cancelled: { title: "Your appointment is reserved", description: "Complete payment to confirm your appointment." },
  reserved: { title: "Your appointment is reserved", description: "Complete payment to confirm your appointment." },
  expired: { title: "Slot released", description: "We couldn't confirm your appointment because payment wasn't completed within 15 minutes. You haven't been charged." },
};

export default function BookingOutcomeIntro({ outcome, titleId, headingRef, seconds = 0, retrySeconds, description: descriptionOverride }: {
  outcome: BookingOutcome;
  seconds?: number;
  retrySeconds?: number;
  description?: string;
  titleId: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const reduced = !!useReducedMotion();
  const { title, description } = copy[outcome];
  const titleText = title;
  const holdingSlot = outcome === "failed" || outcome === "cancelled" || outcome === "reserved";

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }, [outcome, headingRef, reduced]);

  return <header className={styles.intro}>
    <motion.span className={styles.success} aria-hidden initial={reduced ? false : { opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: duration.slow, ease: ease.spring }}>
      {outcome === "confirmed" ? <svg viewBox="0 0 32 32" fill="none"><motion.path d="M8 16.5l5.5 5.5L24 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0 : duration.slower, delay: reduced ? 0 : duration.base, ease: ease.out }} /></svg>
        : <Clock3 />}
    </motion.span>
    <div>
      <h1 className={styles.heading} id={titleId} ref={headingRef} tabIndex={-1}>
        <span className={styles.headingWords}>{titleText}
        {!reduced && <span className={styles.titleSweep} aria-hidden="true"><TextSweepEffect key={outcome} words={[titleText]} sweepMs={duration.slowest * 2000} delayMs={duration.base * 1000} active sweepColor="var(--outcome-color)" sweepHighlightColor="var(--outcome-highlight)" finalColor="var(--outcome-color)" /></span>}</span>
      </h1>
      <p>{descriptionOverride ?? description}</p>
      {(holdingSlot || retrySeconds !== undefined) && <span className={styles.countdownPill}>
        <Clock3 aria-hidden />
        <PaymentCountdown seconds={holdingSlot ? seconds : retrySeconds ?? 0} />
        <span>{holdingSlot ? "left to pay" : "to pay online"}</span>
      </span>}
    </div>
  </header>;
}
