"use client";

import { useId, useState, useRef, type RefObject } from "react";
import Link from "next/link";
import { CalendarDays, CalendarPlus, MapPin, TriangleAlert, Video } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import type { BookingDoctorSummary } from "../../types";
import type { Design20Draft } from "../model";
import type { design20Pricing } from "../pricing";
import { getDesign16HospitalPreview } from "@/features/search/design16HospitalPreview";
import { receiptCalendar } from "../../design7/model";
import { formatBookingDate } from "../../format";
import { design17PatientAvatar } from "../../design17/patients";
import BookingAvatar from "../../shared/BookingAvatar";
import ClinicLocationName from "../../shared/ClinicLocationName";
import HospitalDirections from "../../shared/HospitalDirections";
import ExecutiveSlotTag from "../../components/ExecutiveSlotTag";
import BookingActionDock from "../../shared/BookingActionDock";
import { memberDescription } from "../summary5/presentation";
import ConfirmationTicketSurface from "./ConfirmationTicketSurface";
import NHCareDownloadStrip from "./NHCareDownloadStrip";
import BookingOutcomeIntro from "./BookingOutcomeIntro";
import PendingPaymentActions, { PaymentReservationStatus, type PendingPayment } from "./PendingPaymentActions";
import ConfirmationPaymentDetails from "./ConfirmationPaymentDetails";
import styles from "./AppointmentConfirmation8.module.css";

interface Props {
  doctor: BookingDoctorSummary;
  draft: Design20Draft;
  pricing: ReturnType<typeof design20Pricing>;
  headingRef: RefObject<HTMLHeadingElement | null>;
  recovery?: PendingPayment;
  busy?: boolean;
  onPayOnline?: () => void;
  onPayAtHospital?: () => void;
}

export default function AppointmentConfirmation8({ doctor, draft, pricing, headingRef, recovery, busy, onPayOnline, onPayAtHospital }: Props) {
  const id = useId();
  const recoverySpace = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [calendarReady, setCalendarReady] = useState(false);
  const member = draft.patients.find(entry => entry.id === draft.selectedPatientId);
  const receipt = draft.receipt;
  const selection = receipt?.selection ?? draft.selection;
  const payment = receipt?.payment ?? draft.payment;
  const outcome = recovery ? recovery.expired ? "expired" : recovery.status : "confirmed";
  const hospitalVisit = selection.mode === "hospital";
  const hospitalPayable = Boolean(receipt && payment === "hospital" && pricing.minorUnits.total > 0);
  const paymentPending = hospitalPayable && Boolean(draft.confirmedPaymentPending);
  const canPayOnline = hospitalPayable && (doctor.paymentMethods ?? ["online", "hospital"]).includes("online");
  const directionsUrl = hospitalVisit ? getDesign16HospitalPreview(selection.hospital)?.directionsUrl : undefined;
  const sponsorshipLabel = pricing.hasSponsorship && !pricing.hasCoupon && !pricing.hasHealthCredits ? pricing.sponsorship?.label : undefined;
  const savingsCopy = recovery ? `You're saving ${pricing.discount} on this booking`
    : hospitalPayable ? paymentPending
      ? `Your ${pricing.discount}${sponsorshipLabel ? ` ${sponsorshipLabel}` : ""} discount stays applied`
      : `You'll save ${pricing.discount}${sponsorshipLabel ? ` with ${sponsorshipLabel}` : " on this booking"}`
    : undefined;
  const helper = paymentPending ? "Paying now saves time at the reception desk."
    : hospitalPayable ? `Please pay at the reception desk when you arrive.${canPayOnline ? "" : " Arriving 15 minutes early is recommended."}`
    : undefined;
  const calendarUrl = receipt ? `data:text/calendar;charset=utf-8,${encodeURIComponent(receiptCalendar(receipt, doctor.name))}` : undefined;

  const paymentActions = recovery && <BookingActionDock label="Appointment payment actions" spaceRef={recoverySpace} obscured={draft.stage === "payment"}>
            <div className={styles.recoveryActions}>
              {!recovery.expired && <div className={styles.mobileAmount}><span>Total payable</span><strong>{pricing.total}</strong></div>}
              <PendingPaymentActions recovery={recovery} covered={pricing.minorUnits.total === 0} />
            </div>
          </BookingActionDock>;

  return <article className={styles.confirmation} aria-labelledby={`${id}-title`} data-confirmation-ticket data-outcome={outcome}>
    <BookingOutcomeIntro outcome={outcome} titleId={`${id}-title`} headingRef={headingRef} seconds={recovery?.seconds} description={paymentPending ? "Your online payment didn't go through, but your slot is booked. You can pay now or at the hospital before your consultation." : undefined} />

    <motion.div className={styles.ticket} data-outcome-paper initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: duration.slow, ease: ease.out }}>
      <ConfirmationTicketSurface />
      <div className={styles.columns}>
      <section className={styles.appointment} aria-labelledby={`${id}-appointment`}>
      <div className={styles.body}>
        <h2 id={`${id}-appointment`} className={styles.ticketHeading}>Appointment details</h2>
          <div className={styles.details}>
            {member && <div className={styles.row}><BookingAvatar src={design17PatientAvatar(member)} name={member.patient.name} colorfulInitials /><div><p className={styles.value}>{member.patient.name}</p><p className={styles.supporting}>{memberDescription(member.patient)}</p></div></div>}
            <div className={styles.row}><BookingAvatar src={doctor.img} name={doctor.name} kind="doctor" /><div><p className={styles.value}>{doctor.name}</p><p className={styles.supporting}>{doctor.speciality}</p></div></div>
            <div className={styles.row} data-confirmation-location><span className={styles.detailIcon} aria-hidden>{hospitalVisit ? <MapPin size={20} /> : <Video size={20} />}</span><div className={styles.inlineDetail}><p className={styles.value} title={hospitalVisit ? selection.hospital : undefined}>{hospitalVisit ? <ClinicLocationName location={selection.hospital} /> : "Video consultation"}</p>{hospitalVisit && <HospitalDirections location={selection.hospital} className={styles.directions} />}</div></div>
            <div className={styles.row} data-confirmation-slot>
              <span className={styles.detailIcon} aria-hidden><CalendarDays size={20} /></span>
              <div className={`${styles.slotValue} ${styles.value}`}>
                <time dateTime={selection.date}>{formatBookingDate(selection.date, "short")}<span className={styles.dot} aria-hidden>·</span></time>
                <span className={styles.time}>
                  {selection.time}
                  {calendarUrl && !hospitalPayable && <a className={styles.calendar} href={calendarUrl} download="nh-appointment.ics" onClick={() => setCalendarReady(true)}>
                    <CalendarPlus size={16} aria-hidden />Add to calendar
                  </a>}
                </span>
                <span className={styles.slotType} title="Executive slot"><ExecutiveSlotTag selection={selection} /></span>
              </div>
            </div>
          </div>
      </div>
      </section>
      <div className={styles.sidebar}>
        {paymentPending && <p className={styles.pendingInfo} role="status"><TriangleAlert size={18} aria-hidden />Payment pending: {pricing.total} due</p>}
        {recovery?.expired ? paymentActions : <ConfirmationPaymentDetails savingsCopy={savingsCopy} key={outcome} pricing={pricing} headingId={`${id}-payment`} payment={receipt ? payment : undefined}>
          {paymentActions}
        </ConfirmationPaymentDetails>}
        {recovery && <PaymentReservationStatus recovery={recovery} />}
        {helper && <p className={styles.paymentHelper}>{helper}</p>}
        {canPayOnline && !paymentPending && <div className={styles.onlineNudge}>
          <h3>Skip the billing queue</h3>
          <p>Pay {pricing.total} online now and go straight to your consultation.</p>
          <button type="button" className={styles.secondary} disabled={busy} onClick={onPayOnline}>Pay online</button>
        </div>}
      </div>
      </div>
      <div data-confirmation-tear><NHCareDownloadStrip /></div>
    </motion.div>
    <div className={styles.ending}>
    {!recovery && <BookingActionDock label="Confirmed appointment actions" obscured={draft.stage === "payment"}>
      <div className={styles.footer}>
        <div className={styles.completedActions}>
          {paymentPending ? <>
            <button type="button" className={styles.home} disabled={busy} onClick={onPayOnline}>Pay {pricing.total} now</button>
            <button type="button" className={styles.secondary} disabled={busy} onClick={onPayAtHospital}>Pay at hospital</button>
          </> : hospitalPayable ? <>
            {directionsUrl && <a className={styles.home} href={directionsUrl} target="_blank" rel="noopener noreferrer">Get directions</a>}
            {calendarUrl && <a className={styles.secondary} href={calendarUrl} download="nh-appointment.ics" onClick={() => setCalendarReady(true)}>Add to calendar</a>}
          </> : <Link href="/" className={styles.home}>Back to home</Link>}
        </div>
      </div>
    </BookingActionDock>}
    </div>
    {recovery && <div ref={recoverySpace} className={styles.recoverySpace} aria-hidden />}
    <span className={styles.srOnly} role="status">{calendarReady ? "Calendar file ready to download." : ""}</span>
  </article>;
}
