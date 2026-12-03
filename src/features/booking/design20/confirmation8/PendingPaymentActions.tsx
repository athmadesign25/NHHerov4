"use client";

import Link from "next/link";
import styles from "./AppointmentConfirmation8.module.css";

export interface PendingPayment {
  status: "failed" | "cancelled" | "reserved";
  seconds: number;
  expired: boolean;
  busy: boolean;
  onRetry: () => void;
  onChooseSlot: () => void;
  onSkip: () => void;
}

export function PaymentReservationStatus({ recovery }: { recovery: PendingPayment }) {
  const remaining = Math.max(0, Math.floor(recovery.seconds));
  const minutes = Math.floor(remaining / 60);
  const seconds = String(remaining % 60).padStart(2, "0");

  if (recovery.expired) return null;
  return <div className={styles.hold}>
      <p>Slot reserved for <strong role="timer" aria-live="off" aria-label={`${minutes} minutes ${remaining % 60} seconds remaining`}>{minutes}:{seconds}</strong></p>
      <p className={styles.supporting}>Unpaid reservations are released automatically.</p>
    </div>;
}

export default function PendingPaymentActions({ recovery, covered }: { recovery: PendingPayment; covered: boolean }) {
  return <div className={styles.recoveryActions}>
    <div className={styles.actionChoices}>
      <Link href="/" className={styles.secondary}>Back to home</Link>
      <button type="button" className={styles.home} disabled={recovery.busy} onClick={recovery.expired ? recovery.onChooseSlot : recovery.onRetry}>
        {recovery.busy ? "Please wait…" : recovery.expired ? "Choose another slot" : covered ? "Confirm appointment" : recovery.status === "reserved" ? "Complete payment" : "Retry payment"}
      </button>
    </div>
    {!recovery.expired && recovery.status !== "reserved" && !covered && <button type="button" className={styles.textAction} disabled={recovery.busy} onClick={recovery.onSkip}>Skip for now</button>}
  </div>;
}
