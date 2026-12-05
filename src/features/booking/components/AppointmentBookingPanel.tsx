"use client";

import type { SavedPatient } from "../design14/patients";
import AppointmentPatientRow from "./AppointmentPatientRow";
import { SlotAccessLoginButton, type SlotAccessGate } from "./SlotAccessPreview";
import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
import HospitalDirections from "@/features/booking/shared/HospitalDirections";
import SlotSelectionValue from "@/features/booking/components/SlotSelectionValue";
import ExecutiveSlotTag from "./ExecutiveSlotTag";
import { useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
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
  onMemberChange?: () => void;
  doctor: BookingDoctorSummary;
  selection: AppointmentSelection;
  now: number;
  loaded: boolean;
  notice: string | null;
  autoSelectFirst: boolean;
  needsReplacementTime?: boolean;
  onChange: (selection: AppointmentSelection, action?: "next-available") => void;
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
  memberStep?: { content: ReactNode };
  memberFeedback?: string;
}

/** Shared presentation; availability, persistence, login and navigation stay in its owner. */
export default function AppointmentBookingPanel({
  doctor, selection, now, loaded, notice, autoSelectFirst, needsReplacementTime, onChange,
  price, showOnwards = true, busy, disabled, onContinue, onClose,
  closeLabel = "Close appointment options",
  showDoctorImage = false,
  inMobileSheet = false,
  id, headingRef, actionRef, editActionRef, expanded = true, onOpen,
  secondaryAction, slotGate, member, memberFeedback, onMemberChange, memberStep,
}: AppointmentBookingPanelProps) {
  const generatedId = useId();
  const panelId = id ?? generatedId;
  const reduced = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const selectingMember = Boolean(memberStep?.content);
  const root = useRef<HTMLDivElement>(null);
  const wasSelectingMember = useRef(selectingMember);
  const projectControls = !reduced && !inMobileSheet && !memberStep;
  useLayoutEffect(() => {
    const element = root.current;
    if (element && wasSelectingMember.current && !selectingMember && !reduced) {
      element.dataset.slotReveal = "";
    }
    wasSelectingMember.current = selectingMember;
    return () => { if (element) delete element.dataset.slotReveal; };
  }, [selectingMember, reduced]);

  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [selectingMember]);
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

  return <div ref={root} className={styles.root}
    onAnimationEnd={event => { if (event.target === event.currentTarget) delete event.currentTarget.dataset.slotReveal; }}
    data-appointment-booking-panel data-expanded={expanded} data-slot-access={expanded && !selectingMember && Boolean(slotGate) || undefined}>
    <AnimatePresence initial={false} mode="popLayout">
      {expanded && <motion.div key="options" id={panelId}
        className={`${presentation.panel} ${styles.panel}`} data-appointment-options layout={projectControls ? "position" : false}
        initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0 : duration.base, ease: ease.out, layout: { duration: reduced ? 0 : duration.emphasis, ease: ease.out } }}>
        {!selectingMember && <header className={`${presentation.header} ${showDoctorImage ? styles.doctorHeader : ""}`} data-appointment-header>
          <div className={styles.headerIdentities}>
          {showDoctorImage ? <div className={styles.identity}>
            <BookingAvatar src={doctor.img} name={doctor.name} kind="doctor" />
            <div className={styles.identityText}>
              <h2 id={`${panelId}-heading`} ref={headingRef} tabIndex={-1}>{doctor.name}</h2>
              {doctor.speciality && <p title={doctor.speciality}>{doctor.speciality}</p>}
            </div>
          </div> : <div><h2 id={`${panelId}-heading`} ref={headingRef} tabIndex={-1}>Choose your appointment</h2><p>{doctor.name}</p></div>}
          </div>
          <button type="button" className={presentation.collapse} onClick={onClose} aria-label={closeLabel}>
            <X className={styles.closeIcon} aria-hidden />
          </button>
        </header>}
        <div ref={scrollRef} className={presentation.options} data-appointment-scroll data-lenis-prevent aria-busy={!loaded || undefined}>
          <div data-appointment-intrinsic>
            {notice && <p className={presentation.notice} role="status">{notice}</p>}
            <div key={selectingMember ? "member" : "slots"} inert={!loaded || undefined}>
              {memberStep?.content ?? <>
                <AppointmentSelector animateFieldPositions={!memberStep} preserveModeHeight showHospitalDirections doctor={doctor} selection={selection}
                  now={now} onChange={onChange} slotGate={slotGate} autoSelectFirst={loaded && autoSelectFirst} needsReplacementTime={needsReplacementTime}
                  patientDetails={!slotGate && member ? <AppointmentPatientRow patient={member.patient} feedback={memberFeedback} busy={busy} onChange={onMemberChange} /> : undefined} />
              </>}
            </div>
          </div>
        </div>
      </motion.div>}
    </AnimatePresence>
    {!selectingMember && expanded && slotGate && <div className={styles.guestFooter} data-appointment-login-footer inert={!loaded || undefined}><SlotAccessLoginButton {...slotGate} /></div>}
    {!selectingMember && !(expanded && slotGate) && <motion.div layout={projectControls ? "position" : false} layoutId={projectControls ? `${panelId}-summary` : undefined}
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
