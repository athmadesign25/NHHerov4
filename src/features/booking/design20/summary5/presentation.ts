import type { PaymentChoice, PatientDraft } from "../../design7/model";
import type { ConsultationType } from "../../types";

export function memberDescription(patient: PatientDraft): string {
  const gender = patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1);
  return `${gender} · ${patient.age} ${patient.age === "1" ? "year" : "years"}`;
}

/** Online leads when available; a covered booking never enters a payment gateway. */
export function summaryPaymentActions(total: number, mode: ConsultationType, allowed: readonly PaymentChoice[] = ["online", "hospital"], recovery = false) {
  if (total === 0) return [{ payment: "online" as const, label: "Book appointment" }];
  return (["online", "hospital"] as const)
    .filter(payment => allowed.includes(payment) && (payment !== "hospital" || (mode === "hospital" && !recovery)))
    .map(payment => ({ payment, label: payment === "online" ? recovery ? "Retry payment" : "Pay online" : "Pay at hospital" }));
}
