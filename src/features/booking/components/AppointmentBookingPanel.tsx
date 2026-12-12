"use client";

import CentredDoctorHeader from "./CentredDoctorHeader";
import { design17PatientAvatar } from "../design17/patients";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import type { SavedPatient } from "../design14/patients";
import SlotBookingFooter from "./SlotBookingFooter";
import SlotPreviewSwitch, { useSlotHeaderPreview } from "./SlotPreviewSwitch";
import AppointmentPatientRow from "./AppointmentPatientRow";
import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
import HospitalDirections from "@/features/booking/shared/HospitalDirections";
import SlotSelectionValue from "@/features/booking/components/SlotSelectionValue";
import ExecutiveSlotTag from "./ExecutiveSlotTag";
import { useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import AppointmentSelector, { WalkInContact } from "@/app/search/designs/d20/AppointmentSelector";
import type { AppointmentSelection } from "@/features/booking/design7/model";
import { formatBookingDate } from "@/features/booking/format";
import { getExecutiveSlot } from "@/features/booking/executiveSlots";
import type { AppointmentAvailability, BookingDoctorSummary } from "@/features/booking/types";
import BookingAvatar from "@/features/booking/shared/BookingAvatar";
import { duration, ease } from "@/lib/motion";
// Both entry points intentionally share the profile's existing visual styles.
import presentation from "@/components/ui/profile/ProfileActionDock.module.css";
import styles from "./AppointmentBookingPanel.module.css";

export interface AppointmentBookingPanelProps {
  editingSlot?: boolean;
  entryHospital?: string;
  member?: SavedPatient;
  onMemberChange?: () => void;
  doctor: BookingDoctorSummary;
  availability?: AppointmentAvailability;
  selection: AppointmentSelection;
  now: number;
  loaded: boolean;
  notice: string | null;
  autoSelectFirst: boolean;
  needsReplacementTime?: boolean;
  onChange: (selection: AppointmentSelection, action?: "available-slot") => void;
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
  compactWhenEmpty?: boolean;
  onOpen?: () => void;
  secondaryAction?: ReactNode;
  memberStep?: { content: ReactNode };
  memberFeedback?: string;
}

/** Shared presentation; availability, persistence, login and navigation stay in its owner. */
export default function AppointmentBookingPanel({
  doctor, entryHospital, availability, selection, now, loaded, notice, autoSelectFirst, needsReplacementTime, onChange,
  price, showOnwards = true, busy, disabled, onContinue, onClose,
  closeLabel = "Close appointment options",
  showDoctorImage = false,
  inMobileSheet = false,
  id, headingRef, actionRef, editActionRef, expanded = true, compactWhenEmpty = false, onOpen,
  secondaryAction, editingSlot = false, member, memberFeedback, onMemberChange, memberStep,
}: AppointmentBookingPanelProps) {
  const { layout: activePreview, choose: setChosenPreview, choice, shape, desktop } = useSlotHeaderPreview("2", inMobileSheet);
  const planner = activePreview === "6";
  const compactMobile = activePreview === "5" || planner;
  const centred = activePreview === "3";
  const portraitPanel = expanded && !memberStep?.content && choice === "4";
  const compactHeader = portraitPanel && !member;
  const memberInHeader = activePreview === "2" && showDoctorImage && !inMobileSheet && !!member;
  const identitySpecialty = selection.specialty ?? doctor.speciality;
  const generatedId = useId();
  const panelId = id ?? generatedId;
  const reduced = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const selectingMember = Boolean(memberStep?.content);
  const root = useRef<HTMLDivElement>(null);
  const wasSelectingMember = useRef(selectingMember);
  const projectControls = !reduced && !inMobileSheet && !memberStep && !editingSlot;
  useLayoutEffect(() => {
    const element = root.current;
    if (element && wasSelectingMember.current !== selectingMember && (!selectingMember || choice === "4") && !reduced) {
      element.dataset.slotReveal = "";
    }
    wasSelectingMember.current = selectingMember;
    return () => { if (element) delete element.dataset.slotReveal; };
  }, [selectingMember, choice, reduced]);

  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [selectingMember]);
  useLayoutEffect(() => {
    const viewport = scrollRef.current;
    const content = viewport?.firstElementChild;
    if (!compactHeader || !viewport || !content) return;
    // In a short modal, any row can scroll past Close. Keep its hit area clear.
    const measure = () => viewport.toggleAttribute("data-scrollable", viewport.scrollHeight > viewport.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(content);
    return () => {
      observer.disconnect();
      viewport.removeAttribute("data-scrollable");
    };
  }, [compactHeader]);
  useLayoutEffect(() => {
    const panel = root.current;
    if (!panel?.closest("[data-centered-booking]")) return;
    const resetHeight = () => panel.style.removeProperty("--slot-dialog-height");
    resetHeight();
    window.addEventListener("resize", resetHeight);
    return () => window.removeEventListener("resize", resetHeight);
  }, [selectingMember, inMobileSheet]);

  const changeSelection: AppointmentBookingPanelProps["onChange"] = (next, action) => {
    const panel = root.current;
    const changesAvailability = next.specialty !== selection.specialty || next.mode !== selection.mode || next.hospital !== selection.hospital || next.date !== selection.date;
    if (changesAvailability && panel?.closest("[data-centered-booking]") && !panel.style.getPropertyValue("--slot-dialog-height")) {
      // Keep the frame steady when the new availability replaces the time rail or its footer.
      panel.style.setProperty("--slot-dialog-height", getComputedStyle(panel).height);
    }
    onChange(next, action);
  };
  const showContinue = Boolean(selection.time);
  const appointmentDetails = selection.time ? <div className={presentation.selected}>
    <div className={presentation.selectionDetails}>
      <div className={`${presentation.slotLine} ${styles.slotLine}`}>
        <SlotSelectionValue selection={selection}><strong aria-live="polite" aria-atomic="true">{selection.time
          ? <>{formatBookingDate(selection.date, "compact")}<span aria-hidden>·</span>{selection.time}</>
          : "Choose an available time"}</strong></SlotSelectionValue>
        <button ref={editActionRef} type="button" className={presentation.editSelection} onClick={onOpen}
          disabled={busy} aria-label="Change appointment date, time and consultation details" aria-expanded={false} aria-controls={panelId}><BookingActionLabel>Change</BookingActionLabel></button>
      </div>
      <span className={presentation.consultationSummary}>
        {selection.mode === "hospital" ? <><ClinicLocationName location={selection.hospital} /><HospitalDirections location={selection.hospital} /></> : "Video consultation"}
      </span>
    </div>
  </div> : compactWhenEmpty ? null : <button type="button" className={presentation.summaryPrompt} onClick={onOpen}
    disabled={busy} aria-expanded={false} aria-controls={panelId}><BookingActionLabel>Choose date &amp; time</BookingActionLabel></button>;
  const appointmentPrice = <div className={presentation.price}>
    <strong>{price}</strong>{showOnwards && !selection.time && <span>onwards</span>}
    {getExecutiveSlot(selection) && <span className={styles.mobileExecutive}><ExecutiveSlotTag selection={selection} /></span>}
  </div>;

  const memberIdentity = member && <div className={styles.identity} role="group" aria-label="Selected booking member">
    <BookingAvatar src={design17PatientAvatar(member)} name={member.patient.name} colorfulInitials />
    <AppointmentPatientRow inlineAction={activePreview === "5"} changeLabel={portraitPanel || planner ? "Change member" : "Change"} inHeader patient={member.patient} feedback={memberFeedback} busy={busy || !loaded} onChange={onMemberChange} />
  </div>;

  const memberInSelector = !portraitPanel && !memberInHeader && member
    ? centred || compactMobile ? memberIdentity : <AppointmentPatientRow patient={member.patient} feedback={memberFeedback} busy={busy} onChange={onMemberChange} />
    : undefined;

  return <div data-slot-layout={expanded && !selectingMember ? activePreview : undefined} ref={root} className={styles.root}
    onAnimationEnd={event => { if (event.target === event.currentTarget) delete event.currentTarget.dataset.slotReveal; }}
    data-appointment-booking-panel data-compact-empty={compactWhenEmpty && !expanded && !selection.time || undefined} data-expanded={expanded}>
    {editingSlot && <span id={`${panelId}-edit-title`} className={styles.srOnly}>Edit slot</span>}
    {expanded && choice === "4" && <CentredDoctorHeader portraitPanel preparing={selectingMember} name={doctor.name} image={doctor.img} specialty={identitySpecialty} id={`${panelId}-heading`} headingRef={headingRef} />}
    <AnimatePresence initial={false} mode="popLayout">
      {expanded && <motion.div key="options" id={panelId}
        className={`${presentation.panel} ${styles.panel}`} data-appointment-options data-compact-header={compactHeader || undefined} layoutDependency={expanded} layout={projectControls ? "position" : false}
        initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0 : duration.base, ease: ease.out, layout: { duration: reduced ? 0 : duration.emphasis, ease: ease.out } }}>
        {!selectingMember && <header className={`${presentation.header} ${showDoctorImage ? styles.doctorHeader : ""}`} data-appointment-header data-booking-header={inMobileSheet ? "sheet" : "modal"}>
          {planner ? <div className={styles.plannerDate}>
            <span>{editingSlot ? "Edit appointment" : "Choose an appointment"}</span>
            <h2 id={`${panelId}-heading`} ref={headingRef} tabIndex={-1}>{formatBookingDate(selection.date, "short")}</h2>
          </div> : portraitPanel ? memberIdentity : <div className={styles.headerIdentities} data-member-in-header={memberInHeader || undefined}>
            {centred ? <CentredDoctorHeader shape={shape} name={doctor.name} image={doctor.img} specialty={identitySpecialty} id={`${panelId}-heading`} headingRef={headingRef} /> : showDoctorImage ? <div className={styles.identity}>
              <BookingAvatar src={doctor.img} name={doctor.name} kind="doctor" />
              <div className={styles.identityText}>
                <h2 id={`${panelId}-heading`} ref={headingRef} title={doctor.name} tabIndex={-1}>{doctor.name}</h2>
                {identitySpecialty && <p title={identitySpecialty}>{identitySpecialty}</p>}
              </div>
            </div> : <div><h2 id={`${panelId}-heading`} ref={headingRef} tabIndex={-1}>Choose your appointment</h2><p>{doctor.name}</p></div>}
            {memberInHeader && memberIdentity}
          </div>}
          <button type="button" className={presentation.collapse} onClick={onClose} aria-label={inMobileSheet ? editingSlot ? "Close edit slot" : "Close slot selection" : closeLabel}>
            <X aria-hidden />
          </button>
        </header>}
        <div ref={scrollRef} className={presentation.options} data-appointment-scroll data-lenis-prevent aria-busy={!loaded || undefined}>
          <div data-appointment-intrinsic>
            {notice && !selectingMember && <p className={presentation.notice} role="status">{notice}</p>}
            <div key={selectingMember ? "member" : "slots"} inert={!loaded || (editingSlot && busy) || undefined}>
              {memberStep?.content ?? <>
                <AppointmentSelector key={member?.id} entryHospital={entryHospital} preserveModeHeight showHospitalDirections walkInFooter={!inMobileSheet} doctor={doctor} selection={selection}
                  now={now} onChange={changeSelection} availability={availability} autoSelectFirst={loaded && autoSelectFirst} needsReplacementTime={needsReplacementTime}
                  planner={planner} memberName={member?.patient.name} compactMobile={compactMobile} portraitPanel={portraitPanel} memberAboveHospital={centred} patientDetails={memberInSelector} />
              </>}
            </div>
          </div>
        </div>
      </motion.div>}
    </AnimatePresence>
    {expanded && !selectingMember && <SlotPreviewSwitch mobileSheet={inMobileSheet} desktop={desktop} value={choice} onChange={setChosenPreview} />}
    {expanded && !inMobileSheet && !selectingMember && <footer className={styles.walkInFooter}><WalkInContact /></footer>}
    {expanded && !selectingMember && <SlotBookingFooter className={styles.summary} sheet={inMobileSheet}
      doctorContext={planner ? <div className={styles.plannerDoctor}>
        <BookingAvatar src={doctor.img} name={doctor.name} kind="doctor" />
        <div><strong>{doctor.name}</strong><span>{identitySpecialty}</span></div>
      </div> : undefined}
      selection={selection} price={price} showOnwards={showOnwards} disabled={disabled} onContinue={onContinue}
      buttonRef={actionRef} layoutId={projectControls ? `${panelId}-summary` : undefined}
      label={editingSlot ? (busy ? "Confirming…" : "Confirm") : (busy ? "Continuing…" : "Book appointment")} />}
    {!expanded && !selectingMember && <motion.div layoutDependency={expanded} layout={projectControls ? "position" : false} layoutId={projectControls ? `${panelId}-summary` : undefined}
      className={`${presentation.summary} ${styles.summary}`}
      data-appointment-summary
      transition={{ layout: { duration: reduced ? 0 : duration.emphasis, ease: ease.out } }}>
      <div className={presentation.summaryDetails}>
        {appointmentPrice}
        {appointmentDetails}
      </div>
      <div className={presentation.actionGroup}>
        <button ref={actionRef} type="button" className={presentation.primary}
          aria-expanded={showContinue ? undefined : false} aria-controls={showContinue ? undefined : panelId}
          disabled={showContinue && disabled} onClick={showContinue ? onContinue : onOpen}>
          <span>{editingSlot ? (busy ? "Confirming…" : "Confirm") : (showContinue && busy ? "Continuing…" : "Book appointment")}</span>
        </button>
        {secondaryAction}
      </div>
    </motion.div>}
  </div>;
}
