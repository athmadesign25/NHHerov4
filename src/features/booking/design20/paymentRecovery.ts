import type { Design20Draft } from "./model";
import { confirmDesign20, design20ConfirmedDraft } from "./model";
import { holdAfterPaymentFailure } from "../design15/model";
import { HOLD_DURATION_MS } from "../design7/model";

/** A cancelled or unsuccessful attempt holds the same slot once, without extending a retry. */
export function interruptDesign20Payment(draft: Design20Draft, status: "cancelled" | "failed", now = Date.now()): Design20Draft {
  if (draft.stage !== "payment" || draft.receipt || !draft.identity || !draft.selectedPatientId || !draft.selection.time) return draft;
  return { ...draft, stage: "review", payment: "online", paymentRecovery: status, reservationSkipped: undefined,
    failureHold: holdAfterPaymentFailure(draft.failureHold, draft.selection, now) };
}

/** An interrupted online payment can still confirm a visit that allows payment at reception. */
export function confirmDesign20AfterPaymentInterruption(draft: Design20Draft, authenticated: boolean, hospitalAllowed: boolean, status: "failed" | "cancelled", now = Date.now()): Design20Draft | null {
  if (!hospitalAllowed || draft.stage !== "payment" || draft.receipt || draft.selection.mode !== "hospital") return null;
  const hospitalDraft: Design20Draft = { ...draft, payment: "hospital", stage: "review" };
  const receipt = confirmDesign20(hospitalDraft, authenticated, false, now);
  return receipt ? { ...design20ConfirmedDraft(hospitalDraft, receipt), confirmedPaymentPending: status, confirmedRetryUntil: now + HOLD_DURATION_MS } : null;
}

/** The retry window ends at reception payment. The confirmed receipt is retained. */
export function keepConfirmedHospitalPayment(draft: Design20Draft): Design20Draft {
  return { ...draft, stage: "confirmation", confirmedPaymentPending: undefined, confirmedRetryUntil: undefined };
}

/** A confirmed appointment keeps its reference and no longer depends on slot availability. */
export function startDesign20ConfirmedPayment(draft: Design20Draft, authenticated: boolean, onlineAllowed: boolean, now = Date.now()): Design20Draft | null {
  if (!authenticated || !onlineAllowed || !draft.identity || !draft.selectedPatientId || draft.receipt?.payment !== "hospital" || draft.stage !== "confirmation") return null;
  if (draft.confirmedRetryUntil !== undefined && now >= draft.confirmedRetryUntil) return null;
  return { ...draft, stage: "payment" };
}

export function settleDesign20ConfirmedPayment(draft: Design20Draft, outcome: "success" | "failed" | "cancelled", now = Date.now()): Design20Draft | null {
  if (draft.stage !== "payment" || draft.receipt?.payment !== "hospital") return null;
  if (outcome !== "success") {
    const confirmedRetryUntil = draft.confirmedRetryUntil ?? now + HOLD_DURATION_MS;
    return now >= confirmedRetryUntil ? keepConfirmedHospitalPayment(draft)
      : { ...draft, stage: "confirmation", confirmedPaymentPending: outcome, confirmedRetryUntil };
  }
  return { ...draft, stage: "confirmation", payment: "online", confirmedPaymentPending: undefined, confirmedRetryUntil: undefined,
    receipt: { ...draft.receipt, payment: "online" } };
}

/** Pay later defers payment; it never confirms a booking or starts another hold. */
export function skipDesign20Payment(draft: Design20Draft): Design20Draft {
  if ((draft.stage !== "review" && draft.stage !== "appointment") || draft.receipt || !draft.paymentRecovery || !draft.failureHold || !draft.identity || !draft.selectedPatientId) return draft;
  return { ...draft, stage: "review", reservationSkipped: true };
}
