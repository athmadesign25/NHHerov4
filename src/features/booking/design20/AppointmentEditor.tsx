"use client";

import { useEffect, useId, useRef, useState } from "react";
import { getDesign20ProfileDoctor } from "@/features/search/design20Directory";
import { appointmentDates, DESIGN16_BOOKING_DAYS } from "../appointmentTime";
import { getDesign3BookingSlots } from "../design3Availability";
import type { AppointmentSelection } from "../design7/model";
import type { BookingDoctorSummary } from "../types";
import AppointmentSelector from "@/app/search/designs/d20/AppointmentSelector";
import styles from "./AppointmentEditor.module.css";

interface Props {
  doctor: BookingDoctorSummary;
  selection: AppointmentSelection;
  now: number;
  busy?: boolean;
  onSave: (selection: AppointmentSelection) => boolean;
  onCancel: () => void;
}

/** Edits stay local until an available appointment is explicitly saved. */
export default function AppointmentEditor({ doctor, selection, now: flowNow, busy = false, onSave, onCancel }: Props) {
  const [draft, setDraft] = useState<AppointmentSelection>(() => ({ ...selection }));
  const [needsReplacementTime, setNeedsReplacementTime] = useState(false);
  const [lastChecked, setLastChecked] = useState(flowNow);
  const now = Math.max(lastChecked, flowNow);
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);

  const dates = appointmentDates(now, DESIGN16_BOOKING_DAYS);
  const profile = getDesign20ProfileDoctor(doctor.id, new URLSearchParams({ hospital: draft.hospital }));
  const availableModes = (["hospital", "video"] as const).filter(mode => profile?.modes[mode] === true);
  const slotsFor = (date: string) => getDesign3BookingSlots(doctor.id, date, draft.mode, draft.hospital, new Date(now), DESIGN16_BOOKING_DAYS, "d20").filter(slot => slot.available);
  const slots = slotsFor(draft.date);
  const validSelection = draft.doctorId === doctor.id && availableModes.includes(draft.mode) && dates.includes(draft.date) && slots.some(slot => slot.time === draft.time);
  const showSlotWarning = needsReplacementTime || Boolean(draft.time && !validSelection);

  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);

  const save = () => {
    if (busy) return;
    // The booking controller rechecks the live availability before committing.
    if (validSelection && onSave(draft)) return;
    setDraft(previous => ({ ...previous, time: "" }));
    setNeedsReplacementTime(true);
    setLastChecked(Date.now());
  };

  return <section className={styles.editor} aria-labelledby={`${id}-heading`}>
    <h3 id={`${id}-heading`} ref={heading} tabIndex={-1}>Change appointment</h3>
    <fieldset className={styles.controls} disabled={busy}>
      <legend className={styles.srOnly}>Appointment options</legend>
      <AppointmentSelector showHospitalDirections doctor={doctor} selection={draft} now={now} needsReplacementTime={showSlotWarning} onChange={next => {
        setDraft(next);
        setNeedsReplacementTime(showSlotWarning && !next.time);
      }} />
    </fieldset>
    <div className={styles.actions}>
      <button type="button" className={styles.cancel} disabled={busy} onClick={onCancel}>Cancel</button>
      <button type="button" className={styles.save} disabled={busy || !validSelection} onClick={save}>{busy ? "Saving…" : "Save changes"}</button>
    </div>
  </section>;
}
