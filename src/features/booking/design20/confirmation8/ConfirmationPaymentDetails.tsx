"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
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
  const space = useRef<HTMLDivElement>(null);
  const actions = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = space.current;
    const receipt = element?.querySelector<HTMLElement>("[data-booking-receipt]");
    const reveal = receipt?.querySelector<HTMLElement>("[data-receipt-reveal]");
    const breakdown = reveal?.firstElementChild as HTMLElement | undefined;
    if (!element || !receipt || !reveal || !breakdown) return;
    const measure = () => {
      // Reserve the expanded bill's height independently of its animated disclosure.
      const height = receipt.offsetHeight - reveal.offsetHeight + breakdown.offsetHeight + (actions.current?.offsetHeight ?? 0);
      element.style.setProperty("--confirmation-receipt-height", `${height}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(receipt); observer.observe(breakdown);
    if (actions.current) observer.observe(actions.current);
    return () => observer.disconnect();
  }, []);

  return <section aria-labelledby={headingId}>
    <h2 id={headingId} className={styles.ticketHeading}>Payment details</h2>
    <div ref={space} className={styles.receiptSpace}>
      <BookingReceipt pricing={pricing} headingId={headingId} payment={payment} savingsCopy={savingsCopy} showHeading={false} collapsible={false} />
      {children && <div ref={actions} className={styles.receiptActions}>{children}</div>}
    </div>
  </section>;
}
