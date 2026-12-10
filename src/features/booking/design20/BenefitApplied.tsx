"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import BenefitConfetti from "./BenefitConfetti";
import BenefitIcon, { type BenefitKind } from "./BenefitIcon";
import type { SponsorshipId } from "./pricing";
import styles from "./BenefitApplied.module.css";

export interface AppliedOffer {
  label: string;
  saving: string;
  kind: BenefitKind;
  origin?: DOMRect;
  sponsorId?: SponsorshipId;
}

// Keep reading time independent of the faster celebration animation.
const dismissAfterMs = 7200;

export default function BenefitApplied({ offer, headingId, onClose }: {
  offer: AppliedOffer;
  headingId: string;
  onClose: () => void;
}) {
  const paper = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLButtonElement>(null);
  const status = offer.kind === "coupon" ? "Coupon applied!" : offer.kind === "sponsorship" ? "Sponsorship benefit applied!" : "Health credits applied!";
  const description = offer.kind === "coupon" ? `Using coupon code ${offer.label}` : offer.kind === "sponsorship" ? `Using ${offer.label} benefits` : "Using health credits";
  const reduced = useReducedMotion();
  const autoDismiss = useEffectEvent(onClose);

  useLayoutEffect(() => {
    if (done.current?.closest("dialog[open]")) done.current.focus({ preventScroll: true });
    if (reduced || !paper.current || !offer.origin) return;
    const to = paper.current.getBoundingClientRect();
    const from = offer.origin;
    // Morph the paper alone so neither the lettering nor the check stretches.
    const animation = paper.current.animate([
      { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
      { transform: "none" },
    ], { duration: duration.slow * 1000, easing: `cubic-bezier(${ease.out.join(",")})` });
    return () => animation.cancel();
  }, [offer.origin, reduced]);

  useEffect(() => {
    const timer = window.setTimeout(() => autoDismiss(), dismissAfterMs);
    return () => window.clearTimeout(timer);
  }, []);

  return <>
    {!reduced && <BenefitConfetti />}
    <div className={styles.card} data-kind={offer.kind}>
      <div ref={paper} className={styles.paper} aria-hidden="true" />
      <span className={styles.seal} aria-hidden="true"><BenefitIcon kind={offer.kind} sponsorId={offer.sponsorId} /></span>
      <div className={styles.content}>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close confirmation" data-booking-corner><X aria-hidden /></button>
        <p className={styles.appliedStatus}>{status}</p>
        <h2 className={styles.amount} id={headingId}>Saved {offer.saving}</h2>
        <p className={styles.description} id={`${headingId}-offer`}>{description}</p>
        <button ref={done} data-benefit-done type="button" className={styles.done} onClick={onClose}>
          <BookingActionLabel>Done</BookingActionLabel>
        </button>
      </div>
    </div>
  </>;
}
