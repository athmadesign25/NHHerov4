"use client";

import { useEffect, type RefObject } from "react";
import { CircleAlert, Clock3 } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { duration, ease } from "@/lib/motion";
import styles from "./AppointmentConfirmation8.module.css";

export type BookingOutcome = "confirmed" | "failed" | "cancelled" | "reserved" | "expired";

const copy: Record<BookingOutcome, { title: string; description: string }> = {
  confirmed: { title: "Appointment confirmed", description: "You’ll receive a confirmation email and SMS on your registered contact details." },
  failed: { title: "Payment failed", description: "Your appointment isn’t confirmed yet. Retry payment while your slot is reserved." },
  cancelled: { title: "Payment cancelled", description: "Your appointment isn’t confirmed yet. You can still complete payment for your reserved slot." },
  reserved: { title: "Your slot is reserved", description: "Complete payment before the timer ends to confirm your appointment." },
  expired: { title: "Your slot reservation has expired", description: "The slot has been released. Choose another available time to complete your booking." },
};

export default function BookingOutcomeIntro({ outcome, titleId, headingRef, seconds = 0 }: {
  outcome: BookingOutcome;
  seconds?: number;
  titleId: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const reduced = !!useReducedMotion();
  const { title, description } = copy[outcome];
  const remaining = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(remaining / 60);
  const titleText = outcome === "reserved" ? `${title} for` : title;

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }, [outcome, headingRef, reduced]);

  return <header className={styles.intro}>
    <motion.span className={styles.success} aria-hidden initial={reduced ? false : { opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: duration.slow, ease: ease.spring }}>
      {outcome === "confirmed" ? <svg viewBox="0 0 32 32" fill="none"><motion.path d="M8 16.5l5.5 5.5L24 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0 : duration.slower, delay: reduced ? 0 : duration.base, ease: ease.out }} /></svg>
        : outcome === "failed" || outcome === "cancelled" ? <CircleAlert /> : <Clock3 />}
    </motion.span>
    <div>
      <h1 className={styles.heading} id={titleId} ref={headingRef} tabIndex={-1}>
        <span className={styles.headingWords}>{titleText}
        {!reduced && <span className={styles.titleSweep} aria-hidden="true"><TextSweepEffect key={outcome} words={[titleText]} sweepMs={duration.slowest * 2000} delayMs={duration.base * 1000} active sweepColor="var(--outcome-color)" sweepHighlightColor="var(--outcome-highlight)" finalColor="var(--outcome-color)" /></span>}</span>
        {outcome === "reserved" && <> <span className={styles.headingTimer} role="timer" aria-live="off" aria-label={`${minutes} minutes ${remaining % 60} seconds remaining`}>{minutes}:{String(remaining % 60).padStart(2, "0")}</span></>}
      </h1>
      <p>{description}</p>
    </div>
  </header>;
}
