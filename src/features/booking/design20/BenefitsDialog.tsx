"use client";

import { dismissBookingSheet } from "../shared/dismissBookingSheet";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import type Lenis from "lenis";
import { COUPONS, SPONSORSHIP_PLANS, design20Pricing, isDesign20CouponEligible, type SponsorshipId } from "./pricing";
import styles from "./BenefitsDialog.module.css";
import BenefitApplied, { type AppliedOffer } from "./BenefitApplied";
import BenefitOfferCard from "./BenefitOfferCard";
import type { BenefitKind } from "./BenefitIcon";

interface BenefitsDialogProps {
  kind: BenefitKind;
  fee: string;
  discountCode?: string;
  sponsorshipId?: SponsorshipId | null;
  memberName?: string;
  onCoupon: (code: string) => boolean;
  onSponsorship: (id: SponsorshipId | null) => boolean;
  onClose: () => void;
  busy?: boolean;
  context?: "appointment" | "checkup";
}

export default function BenefitsDialog({ kind, fee, discountCode, sponsorshipId, memberName, onCoupon, onSponsorship, onClose, busy = false, context = "appointment" }: BenefitsDialogProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const codeInput = useRef<HTMLInputElement>(null);
  const close = () => dismissBookingSheet(dialog.current, onClose);
  const startedOnBackdrop = useRef(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [selectedOffer, setApplied] = useState<AppliedOffer | null>(null);
  const coupons = kind === "coupon";
  const pricing = design20Pricing(fee, discountCode, sponsorshipId, kind === "credits");
  const applied: AppliedOffer | null = kind === "credits"
    ? { kind, label: "Health credits", saving: pricing.healthCreditsDiscount }
    : selectedOffer;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    const wasStopped = lenis?.isStopped ?? false;
    element.showModal();
    element.querySelector<HTMLButtonElement>("[data-benefit-done]")?.focus({ preventScroll: true });
    document.body.style.setProperty("overflow", "hidden");
    if (!wasStopped) lenis?.stop();
    return () => {
      element.close();
      document.body.style.setProperty("overflow", overflow);
      if (!wasStopped) lenis?.start();
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

  const confirmOffer = (label: string, saving: string, sponsorId?: SponsorshipId) => {
    if (context === "appointment" && dialog.current) {
      setApplied({ kind, label, saving, sponsorId, origin: dialog.current.getBoundingClientRect() });
    } else {
      close();
    }
  };

  const applyCoupon = (value: string) => {
    const normalized = value.trim().toUpperCase();
    if (normalized && !COUPONS.some(coupon => coupon.code === normalized)) {
      setError("Enter a valid coupon code from the offers below.");
      return;
    }
    if (normalized && !isDesign20CouponEligible(fee, normalized, sponsorshipId)) {
      setError("This coupon does not meet the minimum payable amount.");
      return;
    }
    if (!onCoupon(normalized)) {
      setError("Your booking changed. Close this panel and try again.");
    } else if (!normalized && context === "appointment") {
      setCode("");
      setError("");
    } else if (normalized && normalized !== pricing.coupon?.code) {
      confirmOffer(normalized, design20Pricing(fee, normalized, sponsorshipId).couponDiscount);
    } else {
      close();
    }
  };

  const applySponsorship = (value: SponsorshipId | null) => {
    if (!onSponsorship(value)) {
      setError("Your booking changed. Close this panel and try again.");
      return;
    }
    const next = design20Pricing(fee, discountCode, value);
    if (!value && context === "appointment") {
      setError("");
    } else if (value !== sponsorshipId && next.sponsorship) {
      confirmOffer(next.sponsorship.label, next.sponsorshipDiscount, next.sponsorship.id);
    } else {
      close();
    }
  };

  return <dialog
    ref={dialog}
    className={styles.dialog}
    data-benefit={kind}
    data-applied={applied ? true : undefined}
    data-context={context}
    aria-labelledby={`${id}-heading`}
    aria-describedby={applied ? `${id}-heading-offer` : context === "checkup" ? `${id}-description` : undefined}
    data-lenis-prevent
    onCancel={event => { event.preventDefault(); if (!busy) close(); }}
    onPointerDown={event => { startedOnBackdrop.current = event.target === event.currentTarget; }}
    onClick={event => { if (!busy && startedOnBackdrop.current && event.target === event.currentTarget) close(); }}
  >
    {applied ? <BenefitApplied offer={applied} headingId={`${id}-heading`} onClose={close} /> : <div className={styles.surface}>
      <header className={styles.header} data-booking-header="modal">
        <h2 id={`${id}-heading`}>{coupons ? "Coupons for you" : "Sponsorship benefits"}</h2>
        <button type="button" className={styles.close} aria-label={coupons ? "Close coupons" : "Close sponsorship benefits"} disabled={busy} onClick={close}><X size={20} aria-hidden /></button>
      </header>
      <div className={styles.scrollBody}>
        {context === "checkup" && <p className={styles.description} id={`${id}-description`}>{coupons ? "Savings for your checkup" : memberName ? `Available for ${memberName}` : "Available for your checkup"}</p>}
        {coupons ? <>
          <form className={styles.codeForm} onSubmit={event => { event.preventDefault(); if (code.trim() && !busy) applyCoupon(code); }}>
            <label className={styles.srOnly} htmlFor={`${id}-code`}>Coupon code</label>
            <div>
              <input ref={codeInput} id={`${id}-code`} value={code} placeholder="Enter coupon code" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={24} disabled={busy} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} onChange={event => { setCode(event.target.value.toUpperCase()); setError(""); }} />
              {code && (
                <button type="button" className={styles.clearCode} aria-label="Clear coupon code" disabled={busy} onClick={() => {
                  setCode("");
                  setError("");
                  codeInput.current?.focus();
                }}>
                  <X size={16} aria-hidden />
                </button>
              )}
              {code.trim() && <button type="submit" className={styles.apply} aria-label="Apply entered coupon code" disabled={busy}><BookingActionLabel>Apply</BookingActionLabel></button>}
            </div>
            {error && <p id={`${id}-error`} className={styles.error} role="alert">{error}</p>}
          </form>
          <ul className={styles.offers} aria-label="Available coupons">
            {COUPONS.map(coupon => {
              const eligible = isDesign20CouponEligible(fee, coupon.code, sponsorshipId);
              const selected = pricing.coupon?.code === coupon.code && pricing.hasCoupon;
              const saving = design20Pricing(fee, coupon.code, sponsorshipId).couponDiscount;
              return <BenefitOfferCard kind="coupon" key={coupon.code} name={coupon.code}
                saving={eligible ? `${selected ? "You saved" : "Save"} ${saving} on this booking` : coupon.title}
                description={coupon.percent ? `${coupon.percent}% off the ${context === "checkup" ? "checkup" : "consultation"} fee, up to ₹${coupon.maximum}.` : `Minimum payable ₹${coupon.minimum}${pricing.hasSponsorship ? " after sponsorship" : ""}.`}
                selected={selected} disabled={busy} eligible={eligible}
                onApply={() => applyCoupon(coupon.code)} onRemove={() => applyCoupon("")} />;
            })}
          </ul>
        </> : <>
          <ul className={styles.offers} aria-label="Available sponsorship benefits">
            {SPONSORSHIP_PLANS.map(plan => {
              const selected = plan.id === sponsorshipId;
              const saving = design20Pricing(fee, undefined, plan.id).sponsorshipDiscount;
              return <BenefitOfferCard kind="sponsorship" key={plan.id} name={plan.label} sponsorId={plan.id}
                saving={`${selected ? "You saved" : "Save"} ${saving} on this booking`}
                description={context === "checkup" ? plan.description.replace("consultation", "checkup") : plan.description}
                selected={selected} disabled={busy} onApply={() => applySponsorship(plan.id)} onRemove={() => applySponsorship(null)} />;
            })}
          </ul>
          {error && <p className={styles.error} role="alert">{error}</p>}
        </>}
      </div>
    </div>}
  </dialog>;
}
