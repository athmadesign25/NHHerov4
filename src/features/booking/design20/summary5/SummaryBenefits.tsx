"use client";

import { useId } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import BenefitIcon, { SponsorMark } from "../BenefitIcon";
import { HEALTH_CREDIT_BALANCE, type design20Pricing } from "../pricing";
import styles from "../previous/BookingSummary.module.css";

export interface SummaryBenefitsProps {
  pricing: ReturnType<typeof design20Pricing>;
  discountCode?: string;
  useHealthCredits: boolean;
  disabled: boolean;
  onOpen: (kind: "coupon" | "sponsorship") => void;
  onToggleCredits: () => void;
}

/** Shares Design 4's benefit artifacts and styles with the continuous summary. */
export default function SummaryBenefits({ pricing, discountCode, useHealthCredits, disabled, onOpen, onToggleCredits }: SummaryBenefitsProps) {
  const id = useId();
  const reduced = useReducedMotion();
  const feedback = (value: string) => (
    <AnimatePresence initial={false}>
      <motion.span
        key={value}
        className={styles.benefitFlash}
        aria-hidden
        initial={reduced ? false : { opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: reduced ? 0 : duration.slowest, ease: ease.out }}
      />
    </AnimatePresence>
  );

  return (
    <section className={`${styles.section} ${styles.sharedBenefits}`} data-summary-benefits aria-labelledby={`${id}-benefits`}>
      <h2 id={`${id}-benefits`}>Benefits &amp; savings</h2>
      <div className={styles.benefits}>
        <div className={`${styles.benefit} ${styles.coupon}`} data-applied={pricing.hasCoupon || undefined}>
          {feedback(discountCode ?? "none")}
          <button
            type="button"
            className={styles.benefitMain}
            disabled={disabled}
            onClick={() => onOpen("coupon")}
            aria-label={pricing.hasCoupon ? `Change coupon, ${discountCode} applied` : undefined}
            aria-haspopup="dialog"
          >
            <span className={styles.couponIcon} aria-hidden>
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
            <span><strong>{pricing.hasCoupon ? `${discountCode} applied` : "Apply coupon"}</strong></span>
            <ChevronRight size={16} aria-hidden />
          </button>
        </div>
        <span className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">
          {pricing.hasCoupon ? `Coupon applied. You save ${pricing.couponDiscount}.` : ""}
        </span>
        <div className={`${styles.benefit} ${styles.sponsorship}`} data-applied={pricing.hasSponsorship || undefined}>
          {feedback(pricing.sponsorship?.id ?? "none")}
          <button
            type="button"
            className={styles.benefitMain}
            disabled={disabled}
            onClick={() => onOpen("sponsorship")}
            aria-label={pricing.hasSponsorship ? `Change sponsorship, ${pricing.sponsorship?.label} applied` : undefined}
            aria-haspopup="dialog"
          >
            {pricing.sponsorship ? <SponsorMark id={pricing.sponsorship.id} /> : <BenefitIcon kind="sponsorship" />}
            <span><strong>{pricing.sponsorship ? `${pricing.sponsorship.label} applied` : "Apply sponsorship benefit"}</strong></span>
            <ChevronRight size={16} aria-hidden />
          </button>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={useHealthCredits}
          aria-label={`Use ${HEALTH_CREDIT_BALANCE} health credits`}
          className={`${styles.benefit} ${styles.credits}`}
          data-applied={pricing.hasHealthCredits || undefined}
          disabled={disabled || (!useHealthCredits && pricing.amounts.total === 0)}
          onClick={onToggleCredits}
        >
          {feedback(String(pricing.hasHealthCredits))}
          <BenefitIcon kind="credits" />
          <strong>{pricing.hasHealthCredits ? `${pricing.healthCreditsUsed} health credits applied` : `Use ${HEALTH_CREDIT_BALANCE} health credits`}</strong>
          <span className={styles.switch} aria-hidden><span /></span>
        </button>
      </div>
    </section>
  );
}
