import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import type { PatientDraft } from "../design7/model";
import { memberDescription } from "../design20/summary5/presentation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import DrawnCheck from "@/features/booking/shared/DrawnCheck";
import { duration, ease } from "@/lib/motion";
import styles from "./AppointmentPatientRow.module.css";

export default function AppointmentPatientRow({ patient, busy = false, feedback, onChange, inHeader = false }: {
  patient: PatientDraft;
  inHeader?: boolean;
  busy?: boolean;
  feedback?: string;
  onChange?: () => void;
}) {
  const reduced = useReducedMotion();
  const status = <span role="status" className={styles.status}>
    <AnimatePresence>
      {feedback && <motion.small className={styles.feedback} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : duration.fast, ease: ease.out }}>
        <DrawnCheck />
        {feedback === "Member added successfully"
          ? <>Member added<span className={styles.successSuffix}> successfully</span></>
          : feedback}
      </motion.small>}
    </AnimatePresence>
  </span>;
  return (
    <div className={styles.group} data-header-member={inHeader || undefined}>
      <div className={styles.row} data-appointment-patient-row>
        <strong className={styles.name} title={patient.name}>{patient.name}</strong>
        {onChange && <button type="button" onClick={onChange} disabled={busy} aria-label={`Change member, currently ${patient.name}`}><BookingActionLabel>Change</BookingActionLabel></button>}
        {!inHeader && status}
      </div>
      {inHeader ? <div className={styles.details}>
        <span className={styles.description}>{memberDescription(patient)}</span>
        {status}
      </div> : <span className={styles.description}>{memberDescription(patient)}</span>}
    </div>
  );
}
