"use client";

import { useState } from "react";
import SummaryBenefits from "@/features/booking/shared/SummaryBenefits";
import BenefitsDialog from "@/features/booking/shared/BenefitsDialog";
import type { SponsorshipId } from "@/features/booking/shared/pricing";
import type { HealthPricing } from "./HealthPaymentDetails";

export interface HealthBenefitSelection {
  discountCode: string;
  sponsorshipId: SponsorshipId | null;
  useHealthCredits: boolean;
}
export interface HealthCheckoutBenefitsProps {
  pricing: HealthPricing;
  benefits: HealthBenefitSelection;
  memberName?: string;
  busy?: boolean;
  onBenefitsChange: (benefits: HealthBenefitSelection) => void;
}

export default function HealthCheckoutBenefits({ pricing, benefits, memberName, busy = false, onBenefitsChange, onDialogChange }: HealthCheckoutBenefitsProps & { onDialogChange: (open: boolean) => void }) {
  const [dialog, setDialog] = useState<"coupon" | "sponsorship" | "credits" | null>(null);
  function show(kind: typeof dialog) {
    setDialog(kind);
    onDialogChange(kind !== null);
  }
  return <>
    <SummaryBenefits pricing={pricing} discountCode={benefits.discountCode} useHealthCredits={benefits.useHealthCredits}
      disabled={busy} couponHint="Explore offers for your checkup" onOpen={show} onToggleCredits={() => {
        onBenefitsChange({ ...benefits, useHealthCredits: !benefits.useHealthCredits });
        if (!benefits.useHealthCredits) show("credits");
      }} />
    {dialog && <BenefitsDialog kind={dialog} context="checkup" fee={String(pricing.amounts.base)} discountCode={benefits.discountCode} sponsorshipId={benefits.sponsorshipId} memberName={memberName} busy={busy} onClose={() => show(null)} onCoupon={discountCode => { onBenefitsChange({ ...benefits, discountCode }); return true; }} onSponsorship={sponsorshipId => { onBenefitsChange({ ...benefits, sponsorshipId }); return true; }} />}
  </>;
}
