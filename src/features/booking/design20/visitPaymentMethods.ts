import type { BookingDoctorSummary } from "../types";
import type { ConsultationMode } from "@/features/search/doctorListing";

/** Fixed to clinician identity so sorting or filtering the demo never changes its payment rules. */
type PaymentMethods = NonNullable<BookingDoctorSummary["paymentMethods"]>;
const previewPaymentMethods: Readonly<Partial<Record<string, { hospital: PaymentMethods; video?: PaymentMethods }>>> = {
  "dr-1": { hospital: ["online", "hospital"] },
  "dr-ashley": { hospital: ["online"] },
  "dr-3": { hospital: ["hospital"], video: ["online"] },
  "d20-dr-abhishek-s": { hospital: ["online"] },
  "d20-dr-abhinandan-s-punit": { hospital: ["hospital"] },
};

export function design20VisitPaymentMethods(doctor: Pick<BookingDoctorSummary, "id" | "paymentMethods">, mode: ConsultationMode) {
  return previewPaymentMethods[doctor.id]?.[mode] ?? doctor.paymentMethods;
}
