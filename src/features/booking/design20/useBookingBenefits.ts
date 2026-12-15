import { useState } from "react";
import type { BenefitKind } from "./BenefitIcon";
import type { design20Pricing } from "./pricing";
import type useDesign20Booking from "./useDesign20Booking";

export default function useBookingBenefits(flow: ReturnType<typeof useDesign20Booking>, pricing: ReturnType<typeof design20Pricing>) {
  const [benefits, setBenefits] = useState<BenefitKind | null>(null);
  const toggleCredits = () => {
    const enable = !flow.draft.useHealthCredits;
    if (enable && pricing.minorUnits.total <= pricing.minorUnits.registrationFee) return;
    if (flow.setUseHealthCredits(enable) && enable) setBenefits("credits");
  };
  return { benefits, setBenefits, toggleCredits };
}
