"use client";

import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import { useId, useState, type RefObject } from "react";
import Link from "next/link";
import { CalendarDays, MapPin, Video } from "lucide-react";
import useBookingSurfaceEntrance from "../../shared/useBookingSurfaceEntrance";
import type { BookingDoctorSummary } from "../../types";
import type { Design20Draft } from "../model";
import type { design20Pricing } from "../pricing";
import { receiptCalendar } from "../../design7/model";
import { design17PatientAvatar } from "../../design17/patients";
import BookingAvatar from "../../shared/BookingAvatar";
import ClinicLocationName from "../../shared/ClinicLocationName";
import HospitalDirections from "../../shared/HospitalDirections";
import AppointmentSlotLine from "../AppointmentSlotLine";
import BookingActionDock from "../../shared/BookingActionDock";
import { useMobileSummarySheet } from "../../components/useMobileBookingSheet";
import { memberDescription } from "../summary5/presentation";
import ConfirmationTicketSurface from "./ConfirmationTicketSurface";
import NHCareDownloadStrip from "./NHCareDownloadStrip";
import BookingOutcomeIntro from "./BookingOutcomeIntro";
import PendingPaymentActions, { type PendingPayment } from "./PendingPaymentActions";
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
  const mobile = useMobileSummarySheet();
  const [calendarReady, setCalendarReady] = useState(false);
  const member = draft.patients.find(entry => entry.id === draft.selectedPatientId);
  const receipt = draft.receipt;
  const selection = receipt?.selection ?? draft.selection;
  const payment = receipt?.payment ?? draft.payment;
  const hospitalVisit = selection.mode === "hospital";
  const hospitalPayable = Boolean(receipt && payment === "hospital" && pricing.minorUnits.total > 0);
  const canPayOnline = hospitalPayable && (doctor.paymentMethods ?? ["online", "hospital"]).includes("online");
  const paymentPending = canPayOnline && Boolean(draft.confirmedPaymentPending);
  const outcome = recovery ? recovery.expired ? "expired" : recovery.status : "confirmed";
  const container = useBookingSurfaceEntrance(outcome);
  const savingsCopy = recovery ? `You’re saving ${pricing.discount} on this booking!`
    : hospitalPayable ? `You’ll save ${pricing.discount} on this booking!`
    : undefined;
  const helper = hospitalPayable ? `Please pay at the reception desk when you arrive.${canPayOnline ? "" : " Arriving 15 minutes early is recommended."}`
    : undefined;
  const calendarUrl = receipt ? `data:text/calendar;charset=utf-8,${encodeURIComponent(receiptCalendar(receipt, doctor.name))}` : undefined;

  const recoveryActions = recovery && <PendingPaymentActions recovery={recovery} covered={pricing.minorUnits.total === 0} />;
  const homeAction = <Link href="/" className={styles.secondary}>Back to home</Link>;
  const onlineAction = <button type="button" className={styles.home} disabled={busy} onClick={onPayOnline}>Pay online</button>;
  const onlineActions = <div className={styles.actionChoices}>{homeAction}{onlineAction}</div>;
  const retryActions = <div className={styles.actionChoices}>
    <button type="button" className={styles.secondary} disabled={busy} onClick={onPayAtHospital}>Pay at hospital</button>
    <button type="button" className={styles.home} disabled={busy} onClick={onPayOnline}>Retry payment</button>
  </div>;
  const confirmedRetryActions = <div className={styles.actionChoices}>
    {homeAction}
    <button type="button" className={styles.home} disabled={busy} onClick={onPayOnline}>Retry payment</button>
  </div>;
  const mobileActions = recovery ? recoveryActions : paymentPending ? confirmedRetryActions : canPayOnline
    ? onlineActions
    : <div className={styles.completedActions}>{homeAction}</div>;
  let paymentActions = mobile ? null : recoveryActions;
  if (paymentPending) {
    paymentActions = <div className={styles.pendingPayment}>
      <div className={styles.paymentPrompt}>
        <h3>Online payment not completed</h3>
        <p>Your appointment is confirmed. Retry online or return home.</p>
      </div>
      {!mobile && confirmedRetryActions}
    </div>;
  } else if (canPayOnline) {
    paymentActions = <div className={styles.onlineNudge}>
      <h3>Skip the billing queue</h3>
      <p>Pay {pricing.total} online now to skip the billing queue.</p>
      {!mobile && onlineActions}
    </div>;
  }

  return <article className={styles.confirmation} aria-labelledby={`${id}-title`} data-confirmation-ticket data-outcome={outcome}>
    <BookingOutcomeIntro outcome={outcome} titleId={`${id}-title`} headingRef={headingRef}
      seconds={recovery?.seconds}
      description={recovery && !recovery.expired && recovery.allowHospitalPayment ? "Retry online, or choose Pay at hospital to complete your booking."
        : paymentPending ? "Your online payment didn’t go through, but your appointment is confirmed."
        : hospitalPayable ? helper : undefined} />

    <div ref={container} className={styles.ticket} data-outcome-paper>
      <ConfirmationTicketSurface />
      <div className={styles.columns}>
      <section className={styles.appointment} aria-labelledby={`${id}-appointment`}>
      <div className={styles.body}>
        <h2 id={`${id}-appointment`} className={styles.ticketHeading}>Appointment details</h2>
          <div className={styles.details}>
            {member && <div className={styles.row}><BookingAvatar src={design17PatientAvatar(member)} name={member.patient.name} colorfulInitials /><div><p className={styles.value}>{member.patient.name}</p><p className={styles.supporting}>{memberDescription(member.patient)}</p></div></div>}
            <div className={styles.row}><BookingAvatar src={doctor.img} name={doctor.name} kind="doctor" /><div><p className={styles.value}>{doctor.name}</p><p className={styles.supporting}>{doctor.speciality}</p></div></div>
            <div className={styles.row} data-confirmation-location><span className={styles.detailIcon} aria-hidden>{hospitalVisit ? <MapPin size={20} /> : <Video size={20} />}</span><div className={styles.inlineDetail}><p className={styles.value} title={hospitalVisit ? selection.hospital : undefined}>{hospitalVisit ? <ClinicLocationName location={selection.hospital} directions={<HospitalDirections location={selection.hospital} />} /> : "Video consultation"}</p></div></div>
            <div className={styles.row} data-confirmation-slot>
              <span className={styles.detailIcon} aria-hidden><CalendarDays size={20} /></span>
              <AppointmentSlotLine selection={selection}>
                {calendarUrl && <a className={styles.calendar} href={calendarUrl} download="nh-appointment.ics" onClick={() => setCalendarReady(true)}>
                  <BookingActionLabel>Add to calendar</BookingActionLabel>
                </a>}
              </AppointmentSlotLine>
            </div>
          </div>
      </div>
      </section>
      <div className={styles.sidebar}>
        {recovery?.expired ? !mobile && recoveryActions : <ConfirmationPaymentDetails savingsCopy={savingsCopy} key={outcome} pricing={pricing} headingId={`${id}-payment`} payment={receipt ? payment : undefined}>
          {paymentActions}
        </ConfirmationPaymentDetails>}
      </div>
      </div>
      <div data-confirmation-tear><NHCareDownloadStrip /></div>
    </div>
    {(mobile || (!recovery && !paymentPending && !canPayOnline)) && <BookingActionDock label="Appointment actions" obscured={draft.stage === "payment"}>
      <div className={styles.footer}>
        {mobile ? mobileActions : <div className={styles.completedActions}>{homeAction}</div>}
      </div>
    </BookingActionDock>}
    <span className={styles.srOnly} role="status">{calendarReady ? "Calendar file ready to download." : ""}</span>
  </article>;
}
