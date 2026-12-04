"use client";

import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
import HospitalDirections from "@/features/booking/shared/HospitalDirections";
import SlotSelectionValue from "@/features/booking/components/SlotSelectionValue";
import { useEffect, useId, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarDays, Clock3, MapPin, Video } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import { formatBookingDate } from "../format";
import type { BookingDoctorSummary } from "../types";
import type { AppointmentSelection } from "../design7/model";
import type { SavedPatient } from "../design14/patients";
import BookingAvatar from "../shared/BookingAvatar";
import { design17PatientAvatar } from "../design17/patients";
import BookingOutcomeActions from "../shared/BookingOutcomeActions";
import styles from "./PaymentReservation.module.css";

type Props = {
  seconds: number;
  expired: boolean;
  doctor: BookingDoctorSummary;
  member?: SavedPatient;
  selection: AppointmentSelection;
  total: string;
  busy: boolean;
  onRetry: () => void;
  onChooseSlot: () => void;
};

export default function PaymentReservation({ seconds, expired, doctor, member, selection, total, busy, onRetry, onChooseSlot }: Props) {
  const titleId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();
  const remaining = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(remaining / 60);
  const secondsPart = String(remaining % 60).padStart(2, "0");
  const patient = member?.patient;

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [expired, reduced]);

  return <><motion.section className={styles.reservation} aria-labelledby={titleId}
    initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
    transition={{ duration: reduced ? 0 : duration.slow, ease: ease.out }}>
    <header className={styles.header}>
      <span className={styles.mark} aria-hidden><Clock3 size={32} strokeWidth={1.7} /></span>
      <p className={styles.status}>{expired ? "Reservation expired" : "Payment pending"}</p>
      <h1 ref={heading} tabIndex={-1} id={titleId}>{expired ? "Your slot reservation has expired" : "Your slot is reserved"}</h1>
      <p className={styles.description}>{expired
        ? "The slot has been released. Choose another available time to complete your booking."
        : "Retry payment before the timer ends to confirm your appointment."}</p>
      {!expired && <div className={styles.timerGroup}>
        <span className={styles.timer} role="timer" aria-live="off" aria-label={`${minutes} minutes ${remaining % 60} seconds remaining`}>{minutes}:{secondsPart}</span>
        <span className={styles.timerLabel}>remaining</span>
      </div>}
      {!expired && <p className={styles.release}>Unpaid reservations are released automatically.</p>}
    </header>

    <div className={styles.appointment}>
      {patient && <section aria-labelledby={`${titleId}-patient`}>
        <h2 className={styles.groupHeading} id={`${titleId}-patient`}>Booking for</h2>
        <div className={styles.identity}>
          <BookingAvatar src={design17PatientAvatar(member)} name={patient.name} />
          <div><p className={styles.value}>{patient.name}</p>{patient.age !== "" && <p className={styles.supporting}>{patient.age} {patient.age === "1" ? "year" : "years"}</p>}</div>
        </div>
      </section>}
      <section aria-labelledby={`${titleId}-appointment`}>
        <h2 className={styles.groupHeading} id={`${titleId}-appointment`}>Your appointment</h2>
        <div className={styles.details}>
          <div className={styles.identity}>
            <BookingAvatar src={doctor.img} name={doctor.name} kind="doctor" />
            <div><p className={styles.value}>{doctor.name}</p>{doctor.speciality && <p className={styles.supporting}>{doctor.speciality}</p>}</div>
          </div>
          <div className={styles.detail}>
            <span className={styles.detailIcon} aria-hidden>{selection.mode === "video" ? <Video size={20} /> : <MapPin size={20} />}</span>
            <div><p className={styles.label}>Consultation details</p><p className={styles.value}>{selection.mode === "video" ? "Video consultation" : <><ClinicLocationName location={selection.hospital} /><HospitalDirections location={selection.hospital} /></>}</p></div>
          </div>
          <div className={styles.detail}>
            <span className={styles.detailIcon} aria-hidden><CalendarDays size={20} /></span>
            <div><p className={styles.label}>Slot date &amp; time</p><div className={styles.slotLine}><SlotSelectionValue selection={selection}><p className={styles.value}><time dateTime={selection.date}>{formatBookingDate(selection.date)}</time><span className={styles.dot} aria-hidden>·</span><span className={styles.time}>{selection.time}</span></p></SlotSelectionValue></div></div>
          </div>
        </div>
      </section>
    </div>
  </motion.section>
    <BookingOutcomeActions
      label={expired ? "Expired reservation actions" : "Reserved appointment actions"}
      amount={expired ? undefined : { label: "Amount to pay", value: total }}
      primary={expired
        ? { label: "Choose another slot", onClick: onChooseSlot, disabled: busy }
        : { label: busy ? "Opening payment…" : "Retry payment", onClick: onRetry, disabled: busy }}
      secondary={{ label: "Back to home", href: "/" }}
    />
  </>;
}
