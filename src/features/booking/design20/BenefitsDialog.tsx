"use client";

import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import type Lenis from "lenis";
import { COUPONS, SPONSORSHIP_PLANS, design20Pricing, isDesign20CouponEligible, type SponsorshipId } from "./pricing";
import styles from "./BenefitsDialog.module.css";
import BenefitOfferCard from "./BenefitOfferCard";
import { SponsorMark } from "./BenefitIcon";

interface BenefitsDialogProps {
  kind: "coupon" | "sponsorship";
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
  const startedOnBackdrop = useRef(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const coupons = kind === "coupon";
  const pricing = design20Pricing(fee, discountCode, sponsorshipId);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    const wasStopped = lenis?.isStopped ?? false;
    element.showModal();
    document.body.style.overflow = "hidden";
    if (!wasStopped) lenis?.stop();
    return () => {
      element.close();
      document.body.style.overflow = overflow;
      if (!wasStopped) lenis?.start();
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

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
    if (onCoupon(normalized)) onClose();
    else setError("Your booking changed. Close this panel and try again.");
  };

  const applySponsorship = (value: SponsorshipId | null) => {
    if (onSponsorship(value)) onClose();
    else setError("Your booking changed. Close this panel and try again.");
  };

  return <dialog
    ref={dialog}
    className={styles.dialog}
    data-benefit={kind}
    aria-labelledby={`${id}-heading`}
    aria-describedby={context === "checkup" ? `${id}-description` : undefined}
    data-lenis-prevent
    onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}
    onPointerDown={event => { startedOnBackdrop.current = event.target === event.currentTarget; }}
    onClick={event => { if (!busy && startedOnBackdrop.current && event.target === event.currentTarget) onClose(); }}
  >
    <div className={styles.surface}>
      <header className={styles.header} data-booking-header="modal">
        <h2 id={`${id}-heading`}>{coupons ? "Coupons for you" : "Sponsorship benefits"}</h2>
        <button type="button" className={styles.close} aria-label={coupons ? "Close coupons" : "Close sponsorship benefits"} disabled={busy} onClick={onClose}><X size={20} aria-hidden /></button>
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
              {code.trim() && <button type="submit" className={styles.apply} aria-label="Apply entered coupon code" disabled={busy}>Apply</button>}
            </div>
            {error && <p id={`${id}-error`} className={styles.error} role="alert">{error}</p>}
          </form>
          <ul className={styles.offers} aria-label="Available coupons">
            {COUPONS.map(coupon => {
              const eligible = isDesign20CouponEligible(fee, coupon.code, sponsorshipId);
              const selected = pricing.coupon?.code === coupon.code && pricing.hasCoupon;
              const saving = design20Pricing(fee, coupon.code, sponsorshipId).couponDiscount;
              return <BenefitOfferCard kind="coupon" key={coupon.code} name={coupon.code}
                saving={eligible ? `Save ${saving}` : coupon.title}
                description={context === "checkup" ? coupon.description.replace("consultation", "checkup") : coupon.description}
                selected={selected} disabled={busy} eligible={eligible}
                onApply={() => applyCoupon(coupon.code)} onRemove={() => applyCoupon("")} />;
            })}
          </ul>
        </> : <>
          <ul className={styles.offers} aria-label="Available sponsorship benefits">
            {SPONSORSHIP_PLANS.map(plan => {
              const selected = plan.id === sponsorshipId;
              const saving = design20Pricing(fee, undefined, plan.id).sponsorshipDiscount;
              return <BenefitOfferCard kind="sponsorship" key={plan.id} name={plan.label} mark={<SponsorMark id={plan.id} />}
                saving={`Save ${saving}`}
                description={context === "checkup" ? plan.description.replace("consultation", "checkup") : plan.description}
                selected={selected} disabled={busy} onApply={() => applySponsorship(plan.id)} onRemove={() => applySponsorship(null)} />;
            })}
          </ul>
          {error && <p className={styles.error} role="alert">{error}</p>}
        </>}
      </div>
    </div>
  </dialog>;
}
