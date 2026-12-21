"use client";

import Link from "next/link";
import { useId, useRef } from "react";
import BookingActionDock from "@/features/booking/shared/BookingActionDock";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import { BookingOutcomeIntro, ConfirmationTicketSurface, NHCareDownloadStrip, confirmationStyles as styles, useMobileSummarySheet } from "@/features/booking/shared/BookingConfirmation";
import useBookingSurfaceEntrance from "@/features/booking/shared/useBookingSurfaceEntrance";
import type { SavedPatient } from "@/features/booking/shared/types";
import type { HealthFacility, HealthItem } from "./catalog";
import HealthVisitDetails from "./HealthVisitDetails";
import HealthPaymentDetails, { type HealthPricing } from "./HealthPaymentDetails";

interface HealthBookingDetails {
  items: HealthItem[];
  pricing: HealthPricing;
  facility: HealthFacility;
  member: SavedPatient;
  date: string;
  time: string;
}

type HealthConfirmationProps = HealthBookingDetails & (
  | { outcome: "confirmed"; onRestart: () => void }
  | { outcome: "cancelled"; onReview: () => void; onRetry: () => void; busy: boolean; paymentOpen: boolean }
);

export default function HealthConfirmation(props: HealthConfirmationProps) {
  const { items, facility, member, date, time, pricing, outcome } = props;
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const entrance = useBookingSurfaceEntrance();
  const mobile = useMobileSummarySheet();
  const home = <Link className={styles.secondary} href="/">Back to home</Link>;
  const actions = props.outcome === "cancelled" ? <BookingActionDock label="Payment actions" context="Total payable" value={pricing.total} obscured={props.paymentOpen}>
    <div className={styles.actionChoices}>
      <button type="button" className={styles.secondary} onClick={props.onReview} disabled={props.busy}>Review booking</button>
      <button type="button" className={styles.home} onClick={props.onRetry} disabled={props.busy}>Retry payment</button>
    </div>
  </BookingActionDock> : mobile ? <BookingActionDock label="Checkup actions" context="Booking confirmed" obscured={false}>{home}</BookingActionDock> : home;
  return <article className={styles.confirmation} data-outcome={outcome} data-confirmation-ticket data-booking-dock-frame aria-labelledby={`${id}-title`}>
    <BookingOutcomeIntro outcome={outcome} showHoldTimer={false} title={outcome === "confirmed" ? "Your booking is confirmed" : "Payment not completed"} titleId={`${id}-title`} headingRef={heading}
      description={outcome === "confirmed" ? "We’ll send the details to your registered email and phone number." : "Your selection is saved. Retry payment to confirm your checkup, or review your booking."} />
    <div ref={entrance} className={styles.ticket} data-outcome-paper>
      <ConfirmationTicketSurface />
      <div className={styles.columns}>
        <section className={styles.appointment} aria-labelledby={`${id}-visit`}>
          <h2 className={styles.ticketHeading} id={`${id}-visit`}>Checkup details</h2>
          <HealthVisitDetails items={items} facility={facility} member={member} date={date} time={time} />
        </section>
        <div className={styles.sidebar}>
          <HealthPaymentDetails pricing={pricing} outcome={outcome}>
            {!mobile && <div className={styles.receiptActions}>{actions}</div>}
          </HealthPaymentDetails>
        </div>
      </div>
      <div data-confirmation-tear><NHCareDownloadStrip /></div>
    </div>
    <div className={styles.footer}>
      {props.outcome === "confirmed" && <button className={styles.textAction} type="button" onClick={props.onRestart}><BookingActionLabel>Explore more checkups</BookingActionLabel></button>}
      {mobile && actions}
    </div>
  </article>;
}
