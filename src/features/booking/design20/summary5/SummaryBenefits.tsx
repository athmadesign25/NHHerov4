"use client";

import { useId } from "react";
import { ChevronRight } from "lucide-react";
import SummaryBenefitIcon from "./SummaryBenefitIcon";
import { COUPONS, HEALTH_CREDIT_BALANCE, SPONSORSHIP_PLANS, type design20Pricing } from "../pricing";
import styles from "../previous/BookingSummary.module.css";
import BenefitTicketSurface from "../BenefitTicketSurface";
import cards from "./SummaryBenefits.module.css";

export interface SummaryBenefitsProps {
  couponHint?: string;
  pricing: ReturnType<typeof design20Pricing>;
  discountCode?: string;
  useHealthCredits: boolean;
  disabled: boolean;
  onOpen: (kind: "coupon" | "sponsorship") => void;
  onToggleCredits: () => void;
}

const applyCoupon = "Apply coupon";
const applySponsor = "Apply sponsorship benefit";
const couponTitles = [applyCoupon, ...COUPONS.map(offer => offer.code)];
const sponsorTitles = [applySponsor, ...SPONSORSHIP_PLANS.map(plan => plan.label)];
const creditLabel = { available: `Use ₹${HEALTH_CREDIT_BALANCE} in health credits`, applied: "Health credits", covered: "No health credits needed" };
const creditTitles = Object.values(creditLabel);
const sponsorHint = "View your available benefits";
const creditCovered = "Your booking is already covered";

// Let the browser reserve the wrapped line count at the user's actual width and text size.
function BenefitCopy({ title, titles, description, reserveDescription, feedbackId }: {
  title: string; titles: string[]; description: string; reserveDescription: string; feedbackId?: string;
}) {
  return <span className={cards.copy}>
    <strong className={cards.textStack}>
      {titles.map(label => <span key={label} className={cards.measure} data-label={label} aria-hidden="true" />)}
      <span>{title}</span>
    </strong>
    <small className={`${cards.supporting} ${cards.textStack}`}>
      <span className={cards.measure} data-label={reserveDescription} aria-hidden="true" />
      <span id={feedbackId} aria-live={feedbackId ? "polite" : undefined}>{description}</span>
    </small>
  </span>;
}

export default function SummaryBenefits({ couponHint = "Explore offers for your appointment", pricing, discountCode, useHealthCredits, disabled, onOpen, onToggleCredits }: SummaryBenefitsProps) {
  const id = useId();

  return (
    <section className={`${styles.section} ${styles.sharedBenefits}`} data-summary-benefits aria-labelledby={`${id}-benefits`}>
      <h2 id={`${id}-benefits`}>Benefits &amp; savings</h2>
      <div className={styles.benefits}>
        <div className={`${cards.ticket}`} data-applied={pricing.hasCoupon || undefined}>
          <BenefitTicketSurface />
          <button
            type="button"
            className={cards.ticketButton}
            disabled={disabled}
            onClick={() => onOpen("coupon")}
            aria-label={pricing.hasCoupon ? `Change coupon, ${discountCode} applied` : undefined}
            aria-haspopup="dialog"
          >
            <span className={cards.stub} data-benefit-artwork aria-hidden>
              <SummaryBenefitIcon kind="coupon" />
            </span>
            <BenefitCopy titles={couponTitles} title={pricing.hasCoupon && pricing.coupon ? pricing.coupon.code : applyCoupon}
              reserveDescription={couponHint} description={pricing.hasCoupon ? `Saved ${pricing.couponDiscount} with this coupon` : couponHint} />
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
            <span className={cards.stub} data-benefit-artwork aria-hidden><SummaryBenefitIcon kind="sponsorship" /></span>
            <BenefitCopy titles={sponsorTitles} title={pricing.hasSponsorship && pricing.sponsorship ? pricing.sponsorship.label : applySponsor}
              reserveDescription={sponsorHint} description={pricing.hasSponsorship ? `Saved ${pricing.sponsorshipDiscount} with sponsorship` : sponsorHint} />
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
            disabled={disabled || (!useHealthCredits && pricing.minorUnits.total <= pricing.minorUnits.registrationFee)}
            onClick={onToggleCredits}
          >
            <span className={cards.stub} data-benefit-artwork aria-hidden><SummaryBenefitIcon kind="credits" /></span>
            <BenefitCopy titles={creditTitles} title={pricing.hasHealthCredits ? creditLabel.applied : useHealthCredits ? creditLabel.covered : creditLabel.available}
              reserveDescription={creditCovered} feedbackId={`${id}-credits-feedback`}
              description={pricing.hasHealthCredits ? `Saved ${pricing.healthCreditsDiscount} with health credits` : useHealthCredits ? creditCovered : "1 credit = ₹1"} />
            <span className={cards.switch} aria-hidden><span /></span>
          </button>
        </div>
      </div>
    </section>
  );
}
