"use client";

import styles from "./AppointmentConfirmation8.module.css";

export interface PendingPayment {
  status: "failed" | "cancelled" | "reserved";
  seconds: number;
  expired: boolean;
  busy: boolean;
  onRetry: () => void;
  onChooseSlot: () => void;
  onBookAgain?: () => void;
}

export function PaymentReservationStatus({ recovery }: { recovery: PendingPayment }) {
  if (recovery.expired) return null;
  return <div className={styles.hold}>
    <p>Unpaid bookings are released after the 15 min ends.</p>
  </div>;
}

export default function PendingPaymentActions({ recovery, covered }: { recovery: PendingPayment; covered: boolean }) {
  return <div className={styles.actionChoices}>
    {recovery.expired && <button type="button" className={styles.secondary} disabled={recovery.busy} onClick={recovery.onChooseSlot}>See other slots</button>}
    <button type="button" className={styles.home} disabled={recovery.busy} onClick={recovery.expired ? recovery.onBookAgain ?? recovery.onChooseSlot : recovery.onRetry}>
      {recovery.busy ? "Please wait…" : recovery.expired ? "Book again" : covered ? "Confirm appointment" : "Retry payment"}
    </button>
  </div>;
}
