"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import type { design20Pricing } from "../pricing";
import BookingAmount from "../previous/BookingAmount";
import styles from "./BookingReceipt.module.css";

export default function BookingReceipt({ pricing, headingId }: { pricing: ReturnType<typeof design20Pricing>; headingId: string }) {
  const reduced = useReducedMotion();
  const covered = pricing.minorUnits.total === 0;
  const coveredBy = [pricing.hasSponsorship ? pricing.sponsorship?.label : null, pricing.hasCoupon ? "coupon savings" : null, pricing.hasHealthCredits ? "health credits" : null].filter(Boolean).join(" + ");

  return <div className={styles.receipt} data-booking-receipt>
    <div className={styles.paperShadow}>
      <div className={styles.paper}>
        <h2 id={headingId} className={styles.heading}>Payment details</h2>
        <details className={styles.disclosure}>
          <summary className={styles.total}>
            <span className={styles.totalContent}>
              <Image src="/icons/benefits/to-pay.svg" alt="" width={32} height={32} className={styles.billIcon} />
              <span className={styles.inlineTotal}>
                <span className={styles.totalLabel}>To pay</span>
                <span className={styles.amounts}>
                  {pricing.hasDiscount && <s className={styles.originalAmount} aria-label={`Original amount ${pricing.base}`}>{pricing.base}</s>}
                  <strong className={styles.totalAmount}><BookingAmount value={pricing.total} animated /></strong>
                </span>
              </span>
            </span>
            <ChevronDown className={styles.plainArrow} aria-hidden />
          </summary>
          <dl className={styles.breakdown} aria-label="Bill details">
            <div><dt>Consultation fee</dt><dd>{pricing.base}</dd></div>
            {pricing.hasSponsorship && <div className={styles.saving}><dt>{pricing.sponsorship?.label} benefit</dt><dd>−{pricing.sponsorshipDiscount}</dd></div>}
            {pricing.hasCoupon && <div className={styles.saving}><dt>Coupon savings</dt><dd>−{pricing.couponDiscount}</dd></div>}
            {pricing.hasHealthCredits && <div className={styles.saving}><dt>Health credits</dt><dd>−{pricing.healthCreditsDiscount}</dd></div>}
            {pricing.hasDiscount && <div className={styles.breakdownTotal}><dt>To pay</dt><dd>{pricing.total}</dd></div>}
          </dl>
        </details>
      </div>
    </div>
    <AnimatePresence initial={false}>
      {(covered || pricing.hasDiscount) && <motion.div
        key="benefit-summary"
        className={styles.savings}
        data-summary-savings
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0 : duration.base, ease: ease.out }}
      >
        <p className={styles.savingsRow}>You’re saving <BookingAmount value={pricing.discount} animated /> on this booking!</p>
        {covered && <p className={styles.coverage}>No payment required. {coveredBy ? `Covered by ${coveredBy}.` : "Your appointment is fully covered."}</p>}
      </motion.div>}
    </AnimatePresence>
  </div>;
}
