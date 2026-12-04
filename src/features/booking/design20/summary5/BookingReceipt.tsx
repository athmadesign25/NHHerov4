"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import type { design20Pricing } from "../pricing";
import BookingAmount from "../previous/BookingAmount";
import styles from "./BookingReceipt.module.css";

export default function BookingReceipt({ pricing, headingId, payment, showHeading = true, defaultExpanded = false, collapsible = true, savingsCopy }: { pricing: ReturnType<typeof design20Pricing>; headingId: string; showHeading?: boolean; defaultExpanded?: boolean; collapsible?: boolean; payment?: "online" | "hospital"; savingsCopy?: string }) {
  const reduced = useReducedMotion();
  const [disclosed, setExpanded] = useState(defaultExpanded);
  const expanded = !collapsible || disclosed;
  const TotalHeading = collapsible ? "button" : "div";
  const breakdownId = useId();
  const covered = pricing.minorUnits.total === 0;
  const amountLabel = payment ? covered ? "No payment due" : payment === "online" ? "Paid online" : "Pay at hospital" : "To pay";
  const coveredBy = [pricing.hasSponsorship ? pricing.sponsorship?.label : null, pricing.hasCoupon ? "coupon savings" : null, pricing.hasHealthCredits ? "health credits" : null].filter(Boolean).join(" + ");

  return <div className={styles.receipt} data-booking-receipt>
    <div className={styles.paperShadow}>
      <div className={styles.paper}>
        {showHeading && <h2 id={headingId} className={styles.heading}>Payment details</h2>}
        <div className={styles.disclosure} data-expanded={expanded || undefined}>
          <TotalHeading className={styles.total} data-static={!collapsible || undefined} {...(collapsible ? { type: "button" as const, "aria-expanded": expanded, "aria-controls": breakdownId, onClick: () => setExpanded(value => !value) } : {})}>
            <span className={styles.totalContent}>
              <span className={styles.billSlot}><Image src="/icons/benefits/to-pay.svg" alt="" width={28} height={28} className={styles.billIcon} /></span>
              <span className={styles.inlineTotal}>
                <span className={styles.totalLabel}>{amountLabel}</span>
                <span className={styles.amounts}>
                  {pricing.hasDiscount && <s className={styles.originalAmount} aria-label={`Original amount ${pricing.originalTotal}`}>{pricing.originalTotal}</s>}
                  <strong className={styles.totalAmount}><BookingAmount value={pricing.total} animated /></strong>
                </span>
              </span>
            </span>
            {collapsible && <ChevronDown className={styles.plainArrow} aria-hidden />}
          </TotalHeading>
          {/* The grid's stretched appointment card follows this same animation. */}
          <motion.div id={breakdownId} className={styles.reveal} data-receipt-reveal initial={false}
            animate={{ height: expanded ? "auto" : 0, opacity: expanded ? 1 : 0 }}
            transition={{ height: { duration: reduced ? 0 : duration.slow, ease: ease.out }, opacity: { duration: reduced ? 0 : duration.base, ease: ease.out } }}
            aria-hidden={!expanded} inert={!expanded}>
          <dl className={styles.breakdown} aria-label="Bill details">
            <div><dt>Consultation fee</dt><dd>{pricing.base}</dd></div>
            {pricing.hasRegistrationFee && <div><dt>One-time registration fee</dt><dd>{pricing.registrationFee}</dd></div>}
            {pricing.hasSponsorship && <div className={styles.saving}><dt>{pricing.sponsorship?.label} benefit</dt><dd>−{pricing.sponsorshipDiscount}</dd></div>}
            {pricing.hasCoupon && <div className={styles.saving}><dt>Coupon savings</dt><dd>−{pricing.couponDiscount}</dd></div>}
            {pricing.hasHealthCredits && <div className={styles.saving}><dt>Health credits</dt><dd>−{pricing.healthCreditsDiscount}</dd></div>}
            {(pricing.hasDiscount || pricing.hasRegistrationFee) && <div className={styles.breakdownTotal}><dt>Total amount</dt><dd>{pricing.total}</dd></div>}
          </dl>
          </motion.div>
        </div>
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
        <p className={styles.savingsRow}>{savingsCopy ?? <>{payment ? "You saved " : "You’re saving "}<BookingAmount value={pricing.discount} animated /> on this booking!</>}</p>
        {covered && <p className={styles.coverage}>No payment required. {coveredBy ? `Covered by ${coveredBy}.` : "Your appointment is fully covered."}</p>}
      </motion.div>}
    </AnimatePresence>
  </div>;
}
