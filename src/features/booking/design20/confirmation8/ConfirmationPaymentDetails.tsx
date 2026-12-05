"use client";

import type { ReactNode } from "react";
import type { design20Pricing } from "../pricing";
import BookingReceipt from "../summary5/BookingReceipt";
import styles from "./AppointmentConfirmation8.module.css";

export default function ConfirmationPaymentDetails({ pricing, headingId, payment, savingsCopy, children }: {
  pricing: ReturnType<typeof design20Pricing>;
  headingId: string;
  payment?: "online" | "hospital";
  children?: ReactNode;
  savingsCopy?: string;
}) {
  return <section aria-labelledby={headingId}>
    <h2 id={headingId} className={styles.ticketHeading}>Payment details</h2>
    <BookingReceipt pricing={pricing} headingId={headingId} payment={payment} savingsCopy={savingsCopy} showHeading={false} collapsible={false} />
    {children && <div role="group" aria-label="Appointment payment actions" className={styles.receiptActions}>{children}</div>}
  </section>;
}
