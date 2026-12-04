import type { RefObject } from "react";
import type { PatientDraft } from "../design7/model";
import { memberDescription } from "../design20/summary5/presentation";
import styles from "./AppointmentPatientRow.module.css";

/** Shared with the selection handoff so its final frame matches the slot header. */
export default function AppointmentPatientRow({ patient, identityRef, busy = false, onChange, presentationOnly = false }: {
  patient: PatientDraft;
  identityRef?: RefObject<HTMLDivElement | null>;
  busy?: boolean;
  onChange?: () => void;
  presentationOnly?: boolean;
}) {
  return <div ref={identityRef} className={styles.row} data-appointment-patient-row>
    <strong className={styles.name} title={patient.name}>{patient.name}</strong>
    <span className={styles.separator} aria-hidden>·</span>
    <span className={styles.description}>{memberDescription(patient)}</span>
    <button type="button" onClick={onChange} disabled={busy} tabIndex={presentationOnly ? -1 : undefined} aria-label={`Change member, currently ${patient.name}`}>Change</button>
  </div>;
}
