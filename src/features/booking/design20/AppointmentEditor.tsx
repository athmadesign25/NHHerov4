"use client";

import { useEffect, useId, useState, type RefObject } from "react";
import { getDesign20ProfileDoctor } from "@/features/search/design20Directory";
import { appointmentDates, DESIGN16_BOOKING_DAYS } from "../appointmentTime";
import { getDesign3BookingSlots } from "../design3Availability";
import type { AppointmentSelection } from "../design7/model";
import type { BookingDoctorSummary } from "../types";
import AppointmentSlotDialog from "../components/AppointmentSlotDialog";
import AppointmentBookingPanel from "../components/AppointmentBookingPanel";
import { useAppointmentSheetViewport } from "../components/useMobileBookingSheet";
import type { SavedPatient } from "../design14/patients";
import { hasBookablePractice } from "./specialtyPractices";
import { formatConsultationFee } from "./pricing";
import { getAppointmentFee } from "../executiveSlots";

interface Props {
  doctor: BookingDoctorSummary;
  member?: SavedPatient;
  returnFocusRef?: RefObject<HTMLButtonElement | null>;
  selection: AppointmentSelection;
  now: number;
  busy?: boolean;
  onSave: (selection: AppointmentSelection) => boolean;
  onCancel: () => void;
}

/** Edits stay local until an available appointment is explicitly saved. */
export default function AppointmentEditor({ doctor, member, returnFocusRef, selection, now: flowNow, busy = false, onSave, onCancel }: Props) {
  const [draft, setDraft] = useState<AppointmentSelection>(() => selection.mode === "hospital" && selection.hospital
    ? { ...selection, hospitalConfirmed: true } : { ...selection });
  const [needsReplacementTime, setNeedsReplacementTime] = useState(false);
  const [lastChecked, setLastChecked] = useState(flowNow);
  const now = Math.max(lastChecked, flowNow);
  const id = useId();
  const mobile = useAppointmentSheetViewport();
  // Wait for the exit animation to unmount the dialog and release background focus.
  useEffect(() => () => {
    if (returnFocusRef) requestAnimationFrame(() => returnFocusRef.current?.focus({ preventScroll: true }));
  }, [returnFocusRef]);

  const dates = appointmentDates(now, DESIGN16_BOOKING_DAYS);
  const profile = getDesign20ProfileDoctor(doctor.id, new URLSearchParams({ hospital: draft.hospital }));
  const availableModes = (["hospital", "video"] as const).filter(mode => profile?.modes[mode] === true);
  const slotsFor = (date: string) => getDesign3BookingSlots(doctor.id, date, draft.mode, draft.hospital, new Date(now), DESIGN16_BOOKING_DAYS, "d20").filter(slot => slot.available);
  const slots = slotsFor(draft.date);
  const validSelection = draft.doctorId === doctor.id && hasBookablePractice(draft) && availableModes.includes(draft.mode) && dates.includes(draft.date) && slots.some(slot => slot.time === draft.time);
  const showSlotWarning = needsReplacementTime || Boolean(draft.time && !validSelection);

  const save = () => {
    if (busy) return;
    // The booking controller rechecks the live availability before committing.
    if (validSelection && onSave(draft)) return;
    setDraft(previous => ({ ...previous, time: "" }));
    setNeedsReplacementTime(true);
    setLastChecked(Date.now());
  };

  return <AppointmentSlotDialog mobile={mobile} doctorId={doctor.id} labelledBy={`${id}-edit-title`} onClose={onCancel}>
    <AppointmentBookingPanel id={id} editingSlot inMobileSheet={mobile} showDoctorImage doctor={doctor} member={member}
      selection={draft} now={now} loaded notice={null} autoSelectFirst={false} needsReplacementTime={showSlotWarning}
      price={formatConsultationFee(getAppointmentFee(profile?.fee ?? doctor.fee, draft))} busy={busy} disabled={busy || !validSelection}
      onContinue={save} onClose={onCancel} closeLabel="Close edit slot"
      onChange={next => {
        setDraft(next);
        setNeedsReplacementTime(showSlotWarning && !next.time);
      }} />
  </AppointmentSlotDialog>;
}
