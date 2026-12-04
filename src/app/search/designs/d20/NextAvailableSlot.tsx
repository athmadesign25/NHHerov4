import Image from "next/image";
import { indiaDate } from "@/features/booking/appointmentTime";
import type { ConsultationMode } from "@/features/search/doctorListing";
import styles from "./DefaultDoctorCard.module.css";

export function formatNextAppointment(slot: Date, now = new Date()): string {
  const day = indiaDate(slot) === indiaDate(now) ? "Today" : indiaDate(slot) === indiaDate(now, 1) ? "Tomorrow"
    : slot.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
  const time = slot.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).toUpperCase();
  return `${day}, ${time.replace(" ", "\u00a0")}`;
}

/** The card and its location choices share one slot label and consultation icon. */
export default function NextAvailableSlot({ mode, slot, emptyLabel, listItem = false }: {
  mode: ConsultationMode;
  slot: Date | null;
  emptyLabel: string;
  listItem?: boolean;
}) {
  const label = mode === "hospital" ? "Hospital" : "Video";
  const time = slot ? formatNextAppointment(slot) : emptyLabel;
  return <span className={styles.consultationOption} role={listItem ? "listitem" : undefined} title={`${label}: ${time}`} data-consultation-mode={mode}>
    <Image src={`/icons/doctor-card/${mode}.svg`} alt="" width={16} height={16} className={styles.consultationIcon} />
    <span className={styles.srOnly}>{label}: </span>
    <span className={styles.appointmentTime}>{slot ? <time dateTime={slot.toISOString()}>{time}</time> : time}</span>
  </span>;
}
