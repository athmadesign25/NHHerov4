"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { motion, useReducedMotion } from "framer-motion";
import PaymentCountdown from "./PaymentCountdown";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { duration, ease } from "@/lib/motion";
import { HOLD_DURATION_MS } from "../../design7/model";
import styles from "./AppointmentConfirmation8.module.css";

export type BookingOutcome = "confirmed" | "failed" | "cancelled" | "reserved" | "expired";

const heldAppointmentCopy = { title: "Your appointment is reserved", description: "Retry payment to confirm your appointment. If the timer runs out first, we’ll release your slot." };

const copy: Record<BookingOutcome, { title: string; description: string }> = {
  confirmed: { title: "Appointment confirmed", description: "We've sent the details to your registered email and phone number." },
  failed: heldAppointmentCopy,
  cancelled: heldAppointmentCopy,
  reserved: heldAppointmentCopy,
  expired: { title: "Slot released", description: "Your 15-minute hold has ended. You haven’t been charged. Choose an available time to book again with this doctor." },
};

export default function BookingOutcomeIntro({ outcome, titleId, headingRef, seconds = 0, retrySeconds, description: descriptionOverride, title: titleOverride, showHoldTimer = true }: {
  outcome: BookingOutcome;
  seconds?: number;
  retrySeconds?: number;
  showHoldTimer?: boolean;
  description?: string;
  title?: string;
  titleId: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const reduced = !!useReducedMotion();
  const { title, description } = copy[outcome];
  const titleText = titleOverride ?? title;
  const holdingSlot = showHoldTimer && (outcome === "failed" || outcome === "cancelled" || outcome === "reserved");

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }, [outcome, headingRef, reduced]);

  return <header className={styles.intro}>
    <motion.span className={styles.success} aria-hidden initial={reduced ? false : { opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: duration.slow, ease: ease.spring }}>
      {outcome === "confirmed" ? <svg className={styles.successGlyph} viewBox="0 0 32 32" fill="none"><motion.path d="M8 16.5l5.5 5.5L24 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0 : duration.slower, delay: reduced ? 0 : duration.base, ease: ease.out }} /></svg>
        : outcome === "expired" || !showHoldTimer ? <OutcomeFailure /> : <OutcomeClock />}
    </motion.span>
    <div>
      <h1 className={styles.heading} id={titleId} ref={headingRef} tabIndex={-1}>
        <span className={styles.headingWords}>{titleText}
        {!reduced && <span className={styles.titleSweep} aria-hidden="true"><TextSweepEffect key={outcome} words={[titleText]} sweepMs={duration.slowest * 2000} delayMs={duration.base * 1000} active sweepColor="var(--outcome-color)" sweepHighlightColor="var(--outcome-highlight)" finalColor="var(--outcome-color)" /></span>}</span>
      </h1>
      <p>{descriptionOverride ?? description}</p>
      {(holdingSlot || retrySeconds !== undefined) && <CountdownPill seconds={holdingSlot ? seconds : retrySeconds ?? 0}>
        <span>{holdingSlot ? "left to pay" : "to pay online"}</span>
      </CountdownPill>}
    </div>
  </header>;
}

function OutcomeFailure() {
  return (
    <svg className={`${styles.successGlyph} ${styles.failureGlyph}`} viewBox="0 0 32 32"
      fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="16" cy="16" r="10" />
      <path d="m12.5 12.5 7 7m0-7-7 7" />
    </svg>
  );
}

/**
 * Pending-outcome clock, on the confirmed tick's grid (32-unit box, 2.5
 * stroke) so the two marks match in weight. The face is drawn larger than the
 * tick's width (22 units with its stroke, against 18.5) because a closed
 * circle reads smaller than an open tick of the same width. On arrival the face
 * draws in like the tick, then the hands sweep into place — the minute hand
 * one full turn, the hour hand a quarter turn. It plays once, as the clock
 * appears, then stays still. Reduced motion: a static clock.
 */
function OutcomeClock() {
  return (
    <svg className={`${styles.successGlyph} ${styles.clock}`} viewBox="0 0 32 32"
      fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle className={styles.clockFace} cx="16" cy="16" r="9.75" pathLength="1" />
      <line className={styles.clockMinute} x1="16" y1="16" x2="16" y2="9.75" />
      <line className={styles.clockHour} x1="16" y1="16" x2="20.5" y2="16" />
    </svg>
  );
}

/**
 * Time-left pill. A darker stroke in the pill's own gold runs around its edge
 * — starting at the centre of the top edge and going clockwise — and shrinks
 * in step with the timer: full at the start of the 15-minute hold, gone when
 * it ends. It eases between the timer's once-a-second updates, so it creeps
 * steadily rather than jumping. The outline is traced from the pill's
 * measured size, so it fits whatever width the text gives it.
 */
function CountdownPill({ seconds, children }: { seconds: number; children: ReactNode }) {
  const pill = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const total = HOLD_DURATION_MS / 1000;
  const left = Math.min(1, Math.max(0, seconds / total));

  useLayoutEffect(() => {
    const element = pill.current;
    if (!element) return;
    const measure = () => setSize(current => {
      const w = element.offsetWidth, h = element.offsetHeight;
      return current && current.w === w && current.h === h ? current : { w, h };
    });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={pill} className={styles.countdownPill}>
      {size && <svg className={styles.countdownTrack} viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden="true" focusable="false">
        <path className={styles.countdownProgress} pathLength="1" d={pillOutline(size.w, size.h)} style={{ strokeDashoffset: 1 - left }} />
      </svg>}
      <PaymentCountdown seconds={seconds} />
      {children}
    </span>
  );
}

/** Pill outline traced clockwise from the centre of the top edge and back,
    inset by the stroke's half-width so it sits exactly on the border. */
function pillOutline(width: number, height: number, inset = 1) {
  const x0 = inset, y0 = inset, x1 = width - inset, y1 = height - inset;
  const r = (y1 - y0) / 2;
  const mid = width / 2;
  return `M${mid} ${y0}H${x1 - r}A${r} ${r} 0 0 1 ${x1 - r} ${y1}H${x0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${y0}H${mid}`;
}
