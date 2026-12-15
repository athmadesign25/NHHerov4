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
  onBookAgain?: () => void;
  allowHospitalPayment?: boolean;
  onPayAtHospital?: () => void;
}

export default function PendingPaymentActions({ recovery, covered }: { recovery: PendingPayment; covered: boolean }) {
  return <div className={styles.actionChoices}>
    {recovery.expired && <button type="button" className={styles.secondary} disabled={recovery.busy} onClick={recovery.onChooseSlot}>See other slots</button>}
    {!recovery.expired && recovery.allowHospitalPayment && recovery.onPayAtHospital && <button type="button" className={styles.secondary} disabled={recovery.busy} onClick={recovery.onPayAtHospital}>Pay at hospital</button>}
    {!recovery.expired && !recovery.allowHospitalPayment && <Link href="/" className={styles.secondary} aria-disabled={recovery.busy || undefined}
      onClick={event => { if (recovery.busy) event.preventDefault(); }}>Back to home</Link>}
    <button type="button" className={styles.home} disabled={recovery.busy} onClick={recovery.expired ? recovery.onBookAgain ?? recovery.onChooseSlot : recovery.onRetry}>
      {recovery.busy ? "Please wait…" : recovery.expired ? "Book again" : covered ? "Confirm appointment" : "Retry payment"}
    </button>
  </div>;
}
