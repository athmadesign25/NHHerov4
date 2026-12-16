"use client";

import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import { getDesign16HospitalPreview } from "@/features/search/design16HospitalPreview";
import { getDesign20ProfileDoctor } from "@/features/search/design20Directory";
import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
import HospitalDirections from "@/features/booking/shared/HospitalDirections";
import { useId, useState, type RefObject } from "react";
import Link from "next/link";
import { MapPin, Stethoscope, UserRound, Video } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import type { BookingDoctorSummary } from "../../types";
import { formatBookingDate } from "../../format";
import { receiptCalendar } from "../../design7/model";
import type { Design20Draft } from "../model";
import type { design20Pricing } from "../pricing";
import ConfirmationPayment from "../confirmation3/ConfirmationPayment";
import SuccessMark from "../confirmation3/SuccessMark";
import styles from "./AppointmentConfirmation4.module.css";

interface Props {
  doctor: BookingDoctorSummary;
  draft: Design20Draft;
  pricing: ReturnType<typeof design20Pricing>;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

export default function AppointmentConfirmation4({ doctor, draft, pricing, headingRef }: Props) {
  const id = useId();
  const reduced = useReducedMotion();
  const [calendarReady, setCalendarReady] = useState(false);
  const patient = draft.patients.find(item => item.id === draft.selectedPatientId)?.patient;
  const selection = draft.receipt?.selection ?? draft.selection;
  const travel = getDesign16HospitalPreview(selection.hospital);
  const profile = getDesign20ProfileDoctor(doctor.id, new URLSearchParams({ hospital: selection.hospital }));
  const distance = profile?.practiceLocations?.find(location => location.hospital === selection.hospital)?.distanceKm ?? travel?.distanceKm;
  const payment = draft.receipt?.payment ?? draft.payment;
  const hospitalVisit = selection.mode === "hospital";
  const date = new Date(`${selection.date}T12:00:00Z`);
  const calendarUrl = draft.receipt ? `data:text/calendar;charset=utf-8,${encodeURIComponent(receiptCalendar(draft.receipt, doctor.name))}` : undefined;
  const enter = {
    initial: reduced ? false as const : { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : duration.slower, ease: ease.out },
  };

  return <article className={styles.confirmation} aria-labelledby={`${id}-title`}>
    <header className={styles.hero}>
      <div className={styles.heroHeading}>
        <SuccessMark />
        <div><p className={styles.eyebrow}>You’re all set!</p><h1 id={`${id}-title`} ref={headingRef} tabIndex={-1}>Appointment confirmed</h1></div>
      </div>
      <p className={styles.notification}>You’ll receive a confirmation email and SMS on your registered contact details.</p>
    </header>

    <motion.div className={styles.pass} {...enter}>
      <section className={styles.dateBand} aria-labelledby={`${id}-date`}>
        <span className={styles.dateStamp} aria-hidden>
          <span>{date.toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" })}</span>
          <strong>{date.getUTCDate()}</strong>
        </span>
        <div className={styles.dateText}>
          <h2 id={`${id}-date`}>Slot date &amp; time</h2>
          <p><time dateTime={selection.date}>{formatBookingDate(selection.date)}</time><span className={styles.time}><span className={styles.dateDot} aria-hidden>·</span>{selection.time}</span></p>
        </div>
        {calendarUrl && <a className={styles.calendar} href={calendarUrl} download="nh-appointment.ics" onClick={() => setCalendarReady(true)}><BookingActionLabel>Add to calendar</BookingActionLabel></a>}
      </section>

      <section className={styles.appointment} aria-labelledby={`${id}-appointment`}>
        <h2 id={`${id}-appointment`}>Your appointment</h2>
        <dl className={styles.facts}>
          {patient && <div className={styles.fact}>
            <dt><UserRound size={18} aria-hidden />Member</dt>
            <dd><span className={styles.value}>{patient.name}</span>{patient.age !== "" && <span className={styles.supporting}>{patient.age} {patient.age === "1" ? "year" : "years"}</span>}</dd>
          </div>}
          <div className={styles.fact}>
            <dt><Stethoscope size={18} aria-hidden />Doctor</dt>
            <dd><span className={styles.value}>{doctor.name}</span>{doctor.speciality && <span className={styles.supporting}>{doctor.speciality}</span>}</dd>
          </div>
          <div className={`${styles.fact} ${styles.location}`}>
            <dt>{hospitalVisit ? <MapPin size={18} aria-hidden /> : <Video size={18} aria-hidden />}{hospitalVisit ? "Hospital" : "Consultation"}</dt>
            <dd><span className={styles.value}>{hospitalVisit ? <ClinicLocationName location={selection.hospital} /> : "Video consultation"}
              {hospitalVisit && <HospitalDirections location={selection.hospital} distanceKm={distance} />}
            </span></dd>
          </div>
        </dl>
      </section>

      <div className={styles.payment}><ConfirmationPayment pricing={pricing} paid={payment === "online"} /></div>
      <footer className={styles.footer}>
        <div className={styles.actions}>
          <Link href="/" className={styles.primary}>Back to home</Link>
        </div>
      </footer>
    </motion.div>
    <span className={styles.srOnly} role="status" aria-live="polite">{calendarReady ? "Calendar file ready to download." : ""}</span>
  </article>;
}
