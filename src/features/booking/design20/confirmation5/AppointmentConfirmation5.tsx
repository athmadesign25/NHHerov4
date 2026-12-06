"use client";

import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import { getDesign16HospitalPreview } from "@/features/search/design16HospitalPreview";
import { getDesign20ProfileDoctor } from "@/features/search/design20Directory";
import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
import HospitalDirections from "@/features/booking/shared/HospitalDirections";
import { useId, useState, type RefObject } from "react";
import Link from "next/link";
import { CalendarDays, MapPin, Video } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import type { BookingDoctorSummary } from "../../types";
import { formatBookingDate } from "../../format";
import { receiptCalendar } from "../../design7/model";
import type { Design20Draft } from "../model";
import type { design20Pricing } from "../pricing";
import MemberAvatar from "../../design17/MemberAvatar";
import { design17PatientAvatar } from "../../design17/patients";
import SuccessMark from "../confirmation3/SuccessMark";
import ConfirmationPayment from "./ConfirmationPayment";
import styles from "./AppointmentConfirmation5.module.css";

interface Props {
  doctor: BookingDoctorSummary;
  draft: Design20Draft;
  pricing: ReturnType<typeof design20Pricing>;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

export default function AppointmentConfirmation5({ doctor, draft, pricing, headingRef }: Props) {
  const id = useId();
  const reduced = useReducedMotion();
  const [calendarReady, setCalendarReady] = useState(false);
  const member = draft.patients.find(item => item.id === draft.selectedPatientId);
  const patient = member?.patient;
  const selection = draft.receipt?.selection ?? draft.selection;
  const travel = getDesign16HospitalPreview(selection.hospital);
  const profile = getDesign20ProfileDoctor(doctor.id, new URLSearchParams({ hospital: selection.hospital }));
  const distance = profile?.practiceLocations?.find(location => location.hospital === selection.hospital)?.distanceKm ?? travel?.distanceKm;
  const payment = draft.receipt?.payment ?? draft.payment;
  const hospitalVisit = selection.mode === "hospital";
  const calendarUrl = draft.receipt ? `data:text/calendar;charset=utf-8,${encodeURIComponent(receiptCalendar(draft.receipt, doctor.name))}` : undefined;

  return <article className={styles.confirmation} aria-labelledby={`${id}-title`}>
    <header className={styles.hero}>
      <SuccessMark />
      <div className={styles.heroCopy}>
        <h1 id={`${id}-title`} ref={headingRef} tabIndex={-1}>Your appointment is confirmed</h1>
        <p className={styles.notice}>You’ll receive a confirmation email and SMS on your registered contact details.</p>
      </div>
    </header>

    <motion.div className={styles.receipt}
      initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : duration.slower, ease: ease.out }}>
      <section className={styles.appointment} aria-labelledby={`${id}-appointment`}>
        <h2 id={`${id}-appointment`} className={styles.srOnly}>Your appointment</h2>
        <div className={styles.people}>
          {patient && <div className={styles.person}>
            <MemberAvatar src={design17PatientAvatar(member)} name={patient.name} size={48} className={styles.patientPhoto} />
            <dl className={styles.personDetails}>
              <dt className={styles.srOnly}>Booked for</dt>
              <dd><span className={styles.value}><span className={styles.inlineLabel} aria-hidden>Booked for </span>{patient.name}</span>{patient.age !== "" && <span className={styles.supporting}>{patient.age} {patient.age === "1" ? "year" : "years"}</span>}</dd>
            </dl>
          </div>}
          <div className={styles.person}>
            <MemberAvatar src={doctor.img} name={doctor.name} size={40} className={styles.doctorPhoto} />
            <dl className={styles.personDetails}>
              <dt className={styles.srOnly}>Doctor</dt>
              <dd><span className={styles.value}>{doctor.name}</span>{doctor.speciality && <span className={styles.supporting}>{doctor.speciality}</span>}</dd>
            </dl>
          </div>
        </div>

        <div className={styles.visitDetails}>
          <div className={styles.dateText}>
            <span className={styles.detailIcon} aria-hidden><CalendarDays size={18} /></span>
            <div className={styles.detailContent}>
              <h3 className={styles.detailLabel}>Slot date &amp; time</h3>
              <p className={styles.dateValue}><span className={styles.dateDay}><time dateTime={selection.date}>{formatBookingDate(selection.date)}</time><span className={styles.dot} aria-hidden>·</span></span><span className={styles.time}>{selection.time}</span></p>
            </div>
          </div>
          <div className={styles.consultation}>
            <span className={styles.detailIcon} aria-hidden>{hospitalVisit ? <MapPin size={18} /> : <Video size={18} />}</span>
            <div className={styles.detailContent}>
              <h3 className={styles.detailLabel}>Consultation details</h3>
              <div className={styles.location}>
                <p className={styles.locationText}>{hospitalVisit ? <ClinicLocationName location={selection.hospital} /> : "Video consultation"}
                  {hospitalVisit && <HospitalDirections location={selection.hospital} distanceKm={distance} />}
                </p>
              </div>
            </div>
          </div>
          {calendarUrl && <a className={styles.calendar} href={calendarUrl} download="nh-appointment.ics" onClick={() => setCalendarReady(true)}><BookingActionLabel>Add to calendar</BookingActionLabel></a>}
        </div>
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
