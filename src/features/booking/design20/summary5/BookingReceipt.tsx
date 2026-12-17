"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import type { design20Pricing } from "../pricing";
import BookingAmount from "../previous/BookingAmount";
import styles from "./BookingReceipt.module.css";

export default function BookingReceipt({ pricing, headingId, payment, showHeading = true, defaultExpanded = false, collapsible = true, highlightSavings = false, savingsCopy, feeLabel = "Consultation fee", coveredCopy = "Your appointment is fully covered." }: { pricing: ReturnType<typeof design20Pricing>; headingId: string; showHeading?: boolean; defaultExpanded?: boolean; collapsible?: boolean; highlightSavings?: boolean; payment?: "online" | "hospital"; savingsCopy?: string; feeLabel?: string; coveredCopy?: string }) {
  const reduced = useReducedMotion();
  const [disclosed, setExpanded] = useState(defaultExpanded);
  const expanded = !collapsible || disclosed;
  const TotalHeading = collapsible ? "button" : "div";
  const breakdownId = useId();
  const covered = pricing.minorUnits.total === 0;
  const amountLabel = payment ? covered ? "No payment due" : payment === "online" ? "Paid online" : "Pay at hospital" : "Total payable";
  const coveredBy = [pricing.hasSponsorship ? pricing.sponsorship?.label : null, pricing.hasCoupon ? "coupon savings" : null, pricing.hasHealthCredits ? "health credits" : null].filter(Boolean).join(" + ");

  const project = !reduced && collapsible;
  const rowLayout = project ? "position" as const : false;
  const rowTransition = { duration: project ? duration.emphasis : 0, ease: ease.out };
  const benefitRows = [
    ...(pricing.hasSponsorship ? [{ id: "sponsor", label: `${pricing.sponsorship?.label} benefit`, value: pricing.sponsorshipDiscount }] : []),
    ...(pricing.hasCoupon ? [{ id: "coupon", label: "Coupon savings", value: pricing.couponDiscount }] : []),
    ...(pricing.hasHealthCredits ? [{ id: "credits", label: "Health credits", value: pricing.healthCreditsDiscount }] : []),
  ];

  const showSavings = covered || pricing.hasDiscount;

  return <motion.div layout={project} transition={rowTransition} className={styles.receipt} data-booking-receipt
    data-has-savings={showSavings || undefined} data-animate-benefits={project || undefined}>
    <motion.div layout={rowLayout} className={styles.paperShadow}>
      <div className={styles.paper}>
        {showHeading && <h2 id={headingId} className={styles.heading}>Payment details</h2>}
        <div className={styles.disclosure} data-expanded={expanded || undefined}>
          <TotalHeading className={styles.total} data-static={!collapsible || undefined} {...(collapsible ? { type: "button" as const, "aria-expanded": expanded, "aria-controls": breakdownId, onClick: () => setExpanded(value => !value) } : {})}>
            <span className={styles.totalContent}>
              <span className={styles.billSlot}><Image src="/icons/benefits/to-pay.svg" alt="" width={28} height={28} className={styles.billIcon} /></span>
              <span className={styles.inlineTotal}>
                <span className={styles.totalLabel}>{amountLabel}</span>
                <span className={styles.amounts}>
                  <AnimatePresence initial={false} mode="popLayout">
                    {pricing.hasDiscount && <motion.s key="original" className={styles.originalAmount}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={rowTransition}
                      aria-label={`Original amount ${pricing.originalTotal}`}>{pricing.originalTotal}</motion.s>}
                  </AnimatePresence>
                  <motion.strong layout={rowLayout} className={styles.totalAmount}><BookingAmount value={pricing.total} animated /></motion.strong>
                </span>
              </span>
            </span>
            {collapsible && <ChevronDown className={styles.plainArrow} aria-hidden />}
          </TotalHeading>
          <motion.div id={breakdownId} className={styles.reveal} data-receipt-reveal initial={false}
            animate={{ height: expanded ? "auto" : 0, opacity: expanded ? 1 : 0 }}
            transition={{ height: { duration: reduced ? 0 : duration.slow, ease: ease.out }, opacity: { duration: reduced ? 0 : duration.base, ease: ease.out } }}
            aria-hidden={!expanded} inert={!expanded}>
          <dl className={styles.breakdown} aria-label="Bill details">
            <div><dt>{feeLabel}</dt><dd>{pricing.base}</dd></div>
            {pricing.hasRegistrationFee && <div><dt>One-time registration fee</dt><dd>{pricing.registrationFee}</dd></div>}
            <AnimatePresence initial={false} mode="popLayout">
              {benefitRows.map(row => <motion.div key={row.id} layout={rowLayout} className={styles.saving}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={rowTransition}>
                <dt>{row.label}</dt><dd>−{row.value}</dd>
              </motion.div>)}
              {(pricing.hasDiscount || pricing.hasRegistrationFee) && <motion.div key="total" layout={rowLayout} className={styles.breakdownTotal}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={rowTransition}>
                <dt>Total amount</dt><dd>{pricing.total}</dd>
              </motion.div>}
            </AnimatePresence>
          </dl>
          </motion.div>
        </div>
      </div>
    </motion.div>
    <AnimatePresence initial={false} mode="popLayout">
      {showSavings && <motion.div
        key="benefit-summary" layout={rowLayout}
        className={styles.savings}
        data-summary-savings
        initial={reduced ? false : { opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={rowTransition}
      >
        {highlightSavings && <span key={pricing.discount} className={styles.savingsShimmer} aria-hidden="true" />}
        <p className={styles.savingsRow}>{savingsCopy ?? <>{payment ? "You saved " : "You’re saving "}<BookingAmount value={pricing.discount} animated /> on this booking!</>}</p>
        {covered && <p className={styles.coverage}>No payment required. {coveredBy ? `Covered by ${coveredBy}.` : coveredCopy}</p>}
      </motion.div>}
    </AnimatePresence>
  </motion.div>;
}
