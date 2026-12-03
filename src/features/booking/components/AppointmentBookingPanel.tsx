"use client";

import type { SavedPatient } from "../design14/patients";
import { design17PatientAvatar } from "../design17/patients";
import { memberDescription } from "../design20/summary5/presentation";
import type { SlotAccessGate } from "./SlotAccessPreview";
import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
import HospitalDirections from "@/features/booking/shared/HospitalDirections";
import SlotSelectionValue from "@/features/booking/components/SlotSelectionValue";
import ExecutiveSlotTag from "./ExecutiveSlotTag";
import { useId, type ReactNode, type RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import AppointmentSelector from "@/app/search/designs/d20/AppointmentSelector";
import type { AppointmentSelection } from "@/features/booking/design7/model";
import { formatBookingDate } from "@/features/booking/format";
import { EXECUTIVE_SLOT_PREVIEW, getExecutiveSlot } from "@/features/booking/executiveSlots";
import type { BookingDoctorSummary } from "@/features/booking/types";
import BookingAvatar from "@/features/booking/shared/BookingAvatar";
import { duration, ease } from "@/lib/motion";
// Both entry points intentionally share the profile's existing visual styles.
import presentation from "@/app/doctors/[slug]/DoctorProfileBooking.module.css";
import styles from "./AppointmentBookingPanel.module.css";

export interface AppointmentBookingPanelProps {
  slotGate?: SlotAccessGate;
  member?: SavedPatient;
  memberIdentityRef?: RefObject<HTMLDivElement | null>;
  onMemberChange?: () => void;
  doctor: BookingDoctorSummary;
  selection: AppointmentSelection;
  now: number;
  loaded: boolean;
  notice: string | null;
  autoSelectFirst: boolean;
  onChange: (selection: AppointmentSelection) => void;
  /** Already formatted, so pricing remains with the booking controller. */
  price: string;
  showOnwards?: boolean;
  busy: boolean;
  disabled: boolean;
  onContinue: () => void;
  onClose: () => void;
  closeLabel?: string;
  showDoctorImage?: boolean;
  inMobileSheet?: boolean;
  id?: string;
  headingRef?: RefObject<HTMLHeadingElement | null>;
  actionRef?: RefObject<HTMLButtonElement | null>;
  editActionRef?: RefObject<HTMLButtonElement | null>;
  expanded?: boolean;
  onOpen?: () => void;
  secondaryAction?: ReactNode;
}

/** Shared presentation; availability, persistence, login and navigation stay in its owner. */
export default function AppointmentBookingPanel({
  doctor, selection, now, loaded, notice, autoSelectFirst, onChange,
  price, showOnwards = true, busy, disabled, onContinue, onClose,
  closeLabel = "Close appointment options",
  showDoctorImage = false,
  inMobileSheet = false,
  id, headingRef, actionRef, editActionRef, expanded = true, onOpen,
  secondaryAction, slotGate, member, memberIdentityRef, onMemberChange,
}: AppointmentBookingPanelProps) {
  const generatedId = useId();
  const panelId = id ?? generatedId;
  const reduced = useReducedMotion();
  const showContinue = !slotGate && (expanded || Boolean(selection.time));
  const appointmentDetails = expanded || selection.time ? <div className={presentation.selected}>
    <div className={presentation.selectionDetails}>
      <div className={`${presentation.slotLine} ${styles.slotLine}`}>
        <SlotSelectionValue selection={selection} reserveExecutiveSpace={expanded && selection.mode === "hospital" && Boolean(EXECUTIVE_SLOT_PREVIEW[selection.doctorId])}><strong aria-live="polite" aria-atomic="true">{selection.time
          ? <>{formatBookingDate(selection.date, "compact")}<span aria-hidden>·</span>{selection.time}</>
          : "Choose an available time"}</strong></SlotSelectionValue>
        {!expanded && <button ref={editActionRef} type="button" className={presentation.editSelection} onClick={onOpen}
          disabled={busy} aria-label="Change appointment date, time and consultation details" aria-expanded={false} aria-controls={panelId}>Change</button>}
      </div>
      {!expanded && <span className={presentation.consultationSummary}>
        {selection.mode === "hospital" ? <><ClinicLocationName location={selection.hospital} /><HospitalDirections location={selection.hospital} /></> : "Video consultation"}
      </span>}
    </div>
  </div> : <button type="button" className={presentation.summaryPrompt} onClick={onOpen}
    disabled={busy} aria-expanded={false} aria-controls={panelId}>Choose date &amp; time</button>;
  const appointmentPrice = <div className={presentation.price}>
    <strong>{price}</strong>{showOnwards && !selection.time && <span>onwards</span>}
    {getExecutiveSlot(selection) && <span className={styles.mobileExecutive}><ExecutiveSlotTag selection={selection} /></span>}
  </div>;

  return <div className={styles.root} data-appointment-booking-panel data-expanded={expanded}>
    <AnimatePresence initial={false} mode="popLayout">
      {expanded && <motion.div key="options" id={panelId}
        className={`${presentation.panel} ${styles.panel}`} data-appointment-options layout={reduced || inMobileSheet ? false : "position"}
        initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0 : duration.base, ease: ease.out, layout: { duration: reduced ? 0 : duration.emphasis, ease: ease.out } }}>
        <header className={`${presentation.header} ${showDoctorImage ? styles.doctorHeader : ""}`} data-appointment-header>
          <div className={styles.headerIdentities}>
          {showDoctorImage ? <div className={styles.identity}>
            <BookingAvatar src={doctor.img} name={doctor.name} kind="doctor" />
            <div className={styles.identityText}>
              <h2 id={`${panelId}-heading`} ref={headingRef} tabIndex={-1}>{doctor.name}</h2>
              {doctor.speciality && <p title={doctor.speciality}>{doctor.speciality}</p>}
            </div>
          </div> : <div><h2 id={`${panelId}-heading`} ref={headingRef} tabIndex={-1}>Choose your appointment</h2><p>{doctor.name}</p></div>}
          {!slotGate && member && <div className={styles.patientIdentity}><div ref={memberIdentityRef} className={styles.identity}>
            <BookingAvatar src={design17PatientAvatar(member)} name={member.patient.name} colorfulInitials />
            <div className={styles.identityText}>
              <div className={styles.patientNameRow}>
                <h3><span className={styles.srOnly}>Booking for </span>{member.patient.name}</h3>
                <button type="button" onClick={onMemberChange} disabled={busy} aria-label={`Change member, currently ${member.patient.name}`}>Change</button>
              </div>
              <p>{memberDescription(member.patient)}</p>
            </div>
          </div></div>}
          </div>
          <button type="button" className={presentation.collapse} onClick={onClose} aria-label={closeLabel}>
            <X className={styles.closeIcon} aria-hidden />
          </button>
        </header>
        <div className={presentation.options} data-appointment-scroll data-lenis-prevent aria-busy={!loaded || undefined}>
          <div data-appointment-intrinsic>
            {notice && <p className={presentation.notice} role="status">{notice}</p>}
            <div inert={!loaded || undefined}>
            <AppointmentSelector preserveModeHeight showHospitalDirections doctor={doctor} selection={selection}
              now={now} onChange={onChange} slotGate={slotGate} autoSelectFirst={loaded && autoSelectFirst} />
            </div>
          </div>
        </div>
      </motion.div>}
    </AnimatePresence>
    {!(expanded && slotGate) && <motion.div layout={reduced || inMobileSheet ? false : "position"} layoutId={inMobileSheet ? undefined : `${panelId}-summary`}
      className={`${presentation.summary} ${styles.summary}`}
      data-appointment-summary
      transition={{ layout: { duration: reduced ? 0 : duration.emphasis, ease: ease.out } }}>
      <div className={presentation.summaryDetails}>
        {appointmentPrice}
        {appointmentDetails}
      </div>
      <div className={presentation.actionGroup}>
        {secondaryAction}
        <button ref={actionRef} type="button" className={presentation.primary}
          aria-expanded={showContinue ? undefined : false} aria-controls={showContinue ? undefined : panelId}
          disabled={showContinue && disabled} onClick={showContinue ? onContinue : onOpen}>
          <span>{showContinue && busy ? "Continuing…" : "Book appointment"}</span>
        </button>
      </div>
    </motion.div>}
  </div>;
}
