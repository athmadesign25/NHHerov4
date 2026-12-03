"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ReceiptText, ShieldCheck, Sparkles } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import type { design20Pricing } from "../pricing";
import BookingAmount from "../previous/BookingAmount";
import styles from "./BookingReceipt.module.css";

export default function BookingReceipt({ pricing }: { pricing: ReturnType<typeof design20Pricing> }) {
  const reduced = useReducedMotion();
  const covered = pricing.minorUnits.total === 0;
  const coveredBy = [pricing.hasSponsorship ? pricing.sponsorship?.label : null, pricing.hasCoupon ? "coupon savings" : null, pricing.hasHealthCredits ? "health credits" : null].filter(Boolean).join(" + ");

  return <div className={styles.receipt} data-booking-receipt>
    <div className={styles.paperShadow}>
      <div className={styles.paper}>
        <dl className={styles.breakdown}>
          <div><dt>Consultation fee</dt><dd>{pricing.base}</dd></div>
          {pricing.hasSponsorship && <div className={styles.saving}><dt>{pricing.sponsorship?.label} benefit</dt><dd>−{pricing.sponsorshipDiscount}</dd></div>}
          {pricing.hasCoupon && <div className={styles.saving}><dt>Coupon savings</dt><dd>−{pricing.couponDiscount}</dd></div>}
          {pricing.hasHealthCredits && <div className={styles.saving}><dt>Health credits</dt><dd>−{pricing.healthCreditsDiscount}</dd></div>}
          <div className={styles.total} data-covered={covered || undefined}>
            <dt><ReceiptText aria-hidden /><span>{covered ? "Amount due" : "To pay"}</span></dt>
            <dd><BookingAmount value={covered ? "Fully covered" : pricing.total} animated /></dd>
          </div>
        </dl>
      </div>
    </div>
    <AnimatePresence initial={false}>
      {(covered || pricing.hasDiscount) && <motion.div
        key="benefit-summary"
        className={styles.savings}
        data-summary-savings
        initial={reduced ? false : { opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0 : duration.base, ease: ease.out }}
      >
        {covered ? <>
          <ShieldCheck className={styles.savingsIcon} aria-hidden />
          <div><p className={styles.savingsHeadline}>No payment required</p><p className={styles.coverage}>{coveredBy ? `Covered by ${coveredBy}.` : "Your appointment is fully covered."}</p></div>
        </> : <>
          <Sparkles className={styles.savingsIcon} aria-hidden />
          <p>You save <strong><BookingAmount value={pricing.discount} animated /></strong> on this booking</p>
        </>}
      </motion.div>}
    </AnimatePresence>
  </div>;
}
