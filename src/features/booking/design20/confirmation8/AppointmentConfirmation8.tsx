"use client";

import { useId, useState, useRef, type RefObject } from "react";
import Link from "next/link";
import { CalendarDays, CalendarPlus, MapPin, Video } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import type { BookingDoctorSummary } from "../../types";
import type { Design20Draft } from "../model";
import type { design20Pricing } from "../pricing";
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
}

export default function AppointmentConfirmation8({ doctor, draft, pricing, headingRef, recovery }: Props) {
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
  const calendarUrl = receipt ? `data:text/calendar;charset=utf-8,${encodeURIComponent(receiptCalendar(receipt, doctor.name))}` : undefined;

  return <article className={styles.confirmation} aria-labelledby={`${id}-title`} data-confirmation-ticket data-outcome={outcome}>
    <BookingOutcomeIntro outcome={outcome} titleId={`${id}-title`} headingRef={headingRef} seconds={recovery?.seconds} />

    <motion.div className={styles.ticket} data-outcome-paper initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: duration.slow, ease: ease.out }}>
      <ConfirmationTicketSurface />
      <div className={styles.columns}>
      <section className={styles.appointment} aria-labelledby={`${id}-appointment`}>
      <div className={styles.body}>
        <h2 id={`${id}-appointment`} className={styles.ticketHeading}>Appointment details</h2>
          <div className={styles.details}>
            {member && <div className={styles.row}><BookingAvatar src={design17PatientAvatar(member)} name={member.patient.name} colorfulInitials /><div><p className={styles.value}>{member.patient.name}</p><p className={styles.supporting}>{memberDescription(member.patient)}</p></div></div>}
            <div className={styles.row}><BookingAvatar src={doctor.img} name={doctor.name} kind="doctor" /><div><p className={styles.value}>{doctor.name}</p><p className={styles.supporting}>{doctor.speciality}</p></div></div>
            <div className={styles.row} data-confirmation-location><span className={styles.detailIcon} aria-hidden>{hospitalVisit ? <MapPin size={20} /> : <Video size={20} />}</span><div className={styles.inlineDetail}><p className={styles.value} title={hospitalVisit ? selection.hospital : undefined}>{hospitalVisit ? <ClinicLocationName location={selection.hospital} truncate /> : "Video consultation"}</p>{hospitalVisit && <HospitalDirections location={selection.hospital} className={styles.directions} />}</div></div>
            <div className={styles.row} data-confirmation-slot>
              <span className={styles.detailIcon} aria-hidden><CalendarDays size={20} /></span>
              <div className={styles.slotValue}><p className={styles.value}><time dateTime={selection.date}>{formatBookingDate(selection.date, "short")}</time><span className={styles.dot}>·</span><span className={styles.time}>{selection.time}</span></p><span className={styles.slotType} title="Executive slot"><ExecutiveSlotTag selection={selection} /></span></div>
            </div>
          </div>
      </div>
      </section>
      <div className={styles.sidebar}>
        <ConfirmationPaymentDetails key={outcome} pricing={pricing} headingId={`${id}-payment`} payment={receipt ? payment : undefined}>
          {recovery && <BookingActionDock label="Appointment payment actions" spaceRef={recoverySpace} obscured={draft.stage === "payment"}>
            <div className={styles.recoveryActions}>
              {!recovery.expired && <div className={styles.mobileAmount}><span>Total payable</span><strong>{pricing.total}</strong></div>}
              <PendingPaymentActions recovery={recovery} covered={pricing.minorUnits.total === 0} />
            </div>
          </BookingActionDock>}
        </ConfirmationPaymentDetails>
        {recovery && recovery.status !== "reserved" && <PaymentReservationStatus recovery={recovery} />}
      </div>
      </div>
      <div data-confirmation-tear><NHCareDownloadStrip /></div>
    </motion.div>
    <div className={styles.ending}>
    {!recovery && <BookingActionDock label="Confirmed appointment actions">
      <div className={styles.footer}>
        <div className={styles.completedActions}>
          {calendarUrl && <a className={styles.secondary} href={calendarUrl} download="nh-appointment.ics" onClick={() => setCalendarReady(true)}><CalendarPlus size={16} aria-hidden />Add to calendar</a>}
          <Link href="/" className={styles.home}>Back to home</Link>
        </div>
      </div>
    </BookingActionDock>}
    </div>
    {recovery && <div ref={recoverySpace} className={styles.recoverySpace} aria-hidden />}
    <span className={styles.srOnly} role="status">{calendarReady ? "Calendar file ready to download." : ""}</span>
  </article>;
}
