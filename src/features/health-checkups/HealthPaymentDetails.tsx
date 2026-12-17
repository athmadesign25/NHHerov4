"use client";

import { useId, type ReactNode } from "react";
import BookingReceipt from "@/features/booking/shared/BookingReceipt";
import type { design20Pricing } from "@/features/booking/shared/pricing";
import { guidedSummaryStyles } from "@/features/booking/shared/paymentStyles";
import { confirmationStyles } from "@/features/booking/shared/BookingConfirmation";

export type HealthPricing = ReturnType<typeof design20Pricing>;

export default function HealthPaymentDetails({ pricing, outcome, estimated, children }: { pricing: HealthPricing; estimated?: boolean; outcome?: "confirmed" | "cancelled"; children?: ReactNode }) {
  const id = useId();
  return <section className={outcome ? undefined : guidedSummaryStyles.paymentDetails} aria-labelledby={id}>
    <h2 id={id} className={outcome ? confirmationStyles.ticketHeading : undefined}>{estimated ? "Estimated payment" : "Payment details"}</h2>
    {!estimated && <BookingReceipt pricing={pricing} headingId={id} showHeading={false} collapsible={!outcome}
      highlightSavings={!outcome} feeLabel="Packages & tests" coveredCopy="Your booking is fully covered."
      payment={outcome === "confirmed" ? "online" : undefined} />}
    {children}
  </section>;
}
