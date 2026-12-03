"use client";

import { useId } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import BenefitIcon, { SponsorMark } from "../BenefitIcon";
import { HEALTH_CREDIT_BALANCE, type design20Pricing } from "../pricing";
import styles from "../previous/BookingSummary.module.css";
import BenefitTicketSurface from "../BenefitTicketSurface";
import cards from "./SummaryBenefits.module.css";

export interface SummaryBenefitsProps {
  pricing: ReturnType<typeof design20Pricing>;
  discountCode?: string;
  useHealthCredits: boolean;
  disabled: boolean;
  onOpen: (kind: "coupon" | "sponsorship") => void;
  onToggleCredits: () => void;
}

/** Ticket-shaped entry cards share the offer dialog’s benefit hierarchy. */
export default function SummaryBenefits({ pricing, discountCode, useHealthCredits, disabled, onOpen, onToggleCredits }: SummaryBenefitsProps) {
  const id = useId();
  const reduced = useReducedMotion();

  return (
    <section className={`${styles.section} ${styles.sharedBenefits}`} data-summary-benefits aria-labelledby={`${id}-benefits`}>
      <h2 id={`${id}-benefits`}>Benefits &amp; savings</h2>
      <div className={styles.benefits}>
        <div className={cards.ticket} data-applied={pricing.hasCoupon || undefined}>
          <BenefitTicketSurface />
          <button
            type="button"
            className={cards.ticketButton}
            disabled={disabled}
            onClick={() => onOpen("coupon")}
            aria-label={pricing.hasCoupon ? `Change coupon, ${discountCode} applied` : undefined}
            aria-haspopup="dialog"
          >
            <span className={cards.stub} aria-hidden>
              <AnimatePresence initial={false}>
                <motion.span
                  key={discountCode ?? "none"}
                  initial={reduced ? false : { scale: .95 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: reduced ? 0 : duration.emphasis, ease: ease.out }}
                >
                  <BenefitIcon kind="coupon" />
                </motion.span>
              </AnimatePresence>
            </span>
            <span className={cards.copy}><strong>{pricing.hasCoupon ? `${discountCode} applied` : "Apply coupon"}</strong><small>{pricing.hasCoupon ? `You save ${pricing.couponDiscount}` : "Explore offers for your appointment"}</small></span>
            <ChevronRight size={16} aria-hidden />
          </button>
        </div>
        <span className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">
          {pricing.hasCoupon ? `Coupon applied. You save ${pricing.couponDiscount}.` : ""}
        </span>
        <div className={`${cards.ticket} ${cards.sponsorship}`} data-applied={pricing.hasSponsorship || undefined}>
          <BenefitTicketSurface />
          <button
            type="button"
            className={cards.ticketButton}
            disabled={disabled}
            onClick={() => onOpen("sponsorship")}
            aria-label={pricing.hasSponsorship ? `Change sponsorship, ${pricing.sponsorship?.label} applied` : undefined}
            aria-haspopup="dialog"
          >
            <span className={cards.stub} aria-hidden>{pricing.sponsorship ? <SponsorMark id={pricing.sponsorship.id} /> : <BenefitIcon kind="sponsorship" />}</span>
            <span className={cards.copy}><strong>{pricing.sponsorship ? `${pricing.sponsorship.label} applied` : "Apply sponsorship benefit"}</strong><small>{pricing.hasSponsorship ? `You save ${pricing.sponsorshipDiscount}` : "View your available benefits"}</small></span>
            <ChevronRight size={16} aria-hidden />
          </button>
        </div>
        <div className={`${cards.ticket} ${cards.credits}`} data-applied={pricing.hasHealthCredits || undefined}>
          <BenefitTicketSurface />
          <button
            type="button"
            role="switch"
            aria-checked={useHealthCredits}
            aria-label={`Use ₹${HEALTH_CREDIT_BALANCE} in health credits`}
            aria-describedby={`${id}-credits-feedback`}
            className={cards.ticketButton}
            disabled={disabled || (!useHealthCredits && pricing.amounts.total === 0)}
            onClick={onToggleCredits}
          >
            <span className={cards.stub} aria-hidden><BenefitIcon kind="credits" /></span>
            <span className={cards.copy}>
              <strong>{pricing.hasHealthCredits ? "Health credits applied" : useHealthCredits ? "No health credits needed" : `Use ₹${HEALTH_CREDIT_BALANCE} in health credits`}</strong>
              <small id={`${id}-credits-feedback`} aria-live="polite">{pricing.hasHealthCredits ? `You saved ${pricing.healthCreditsDiscount}` : useHealthCredits ? "Your booking is already covered" : "1 credit = ₹1"}</small>
            </span>
            <span className={cards.switch} aria-hidden><span /></span>
          </button>
        </div>
      </div>
    </section>
  );
}
