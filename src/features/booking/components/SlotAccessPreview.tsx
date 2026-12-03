"use client";

import { useId, type ReactNode } from "react";
import styles from "./SlotAccessPreview.module.css";

export interface SlotAccessGate { onUnlock: () => void }

/** The real calendar/slot presentation with inert dummy data and a gradual reveal gate. */
export default function SlotAccessPreview({ onUnlock, children }: SlotAccessGate & { children: ReactNode }) {
  const id = useId();
  return <section className={styles.gate} aria-labelledby={id} data-slot-access-preview>
    <div className={styles.preview}>
      <div className={styles.dummy} aria-hidden="true" inert>{children}</div>
      <div className={styles.progressiveBlur} aria-hidden><span /><span /><span /></div>
    </div>
    <div className={styles.invitation}>
      <h3 id={id}>Find a time that works for you</h3>
      <p>Log in to see available slots and book your appointment.</p>
      <button type="button" onClick={onUnlock}>Log in to view slots</button>
    </div>
  </section>;
}
