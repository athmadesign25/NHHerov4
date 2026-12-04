"use client";

import { useId, type ReactNode } from "react";
import { formatBookingDate } from "../format";
import styles from "./SlotAccessPreview.module.css";

export interface SlotAccessGate { onUnlock: () => void }

export function SlotAccessLoginButton({ onUnlock }: SlotAccessGate) {
  return <button type="button" className={styles.loginButton} onClick={onUnlock}>Log in to view slots</button>;
}

/** Only dummy times are concealed; the selected date remains clear and editable. */
export default function SlotAccessPreview({ onUnlock, date, children }: SlotAccessGate & { date: string; children: ReactNode }) {
  const id = useId();
  return <section aria-labelledby={id} data-slot-access-preview>
    <div className={styles.gate}>
      <div className={styles.preview}>
        <div className={styles.dummy} aria-hidden="true" inert>{children}</div>
        <div className={styles.progressiveBlur} aria-hidden><span /><span /></div>
      </div>
      <div className={styles.invitation}>
        <div className={styles.copy}>
          <h3 id={id}>Find a time for {formatBookingDate(date, "short")}</h3>
          <p>Log in with your mobile number to see and book them.</p>
        </div>
        <SlotAccessLoginButton onUnlock={onUnlock} />
      </div>
    </div>
  </section>;
}
