"use client";

import { useId, type ReactNode } from "react";
import { formatBookingDate } from "../format";
import styles from "./SlotAccessPreview.module.css";

export interface SlotAccessGate { onUnlock: () => void; memberRequired?: boolean }

export function SlotAccessLoginButton({ onUnlock, memberRequired }: SlotAccessGate) {
  return <button type="button" className={styles.loginButton} onClick={onUnlock}>{memberRequired ? "Choose a member" : "Log in to view slots"}</button>;
}

/** Only dummy times are concealed; the selected date remains clear and editable. */
export default function SlotAccessPreview({ onUnlock, memberRequired, date, children }: SlotAccessGate & { date: string; children: ReactNode }) {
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
          <p>{memberRequired ? "Choose who the appointment is for to see available times." : "Log in with your mobile number to see and book them."}</p>
        </div>
        <SlotAccessLoginButton onUnlock={onUnlock} memberRequired={memberRequired} />
      </div>
    </div>
  </section>;
}
