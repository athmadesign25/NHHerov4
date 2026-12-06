"use client";

import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import { getAppointmentFee } from "@/features/booking/executiveSlots";
import { useCallback, useEffect, useId, useRef, useState, type RefObject } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Phone } from "lucide-react";
import AppointmentBookingPanel from "@/features/booking/components/AppointmentBookingPanel";
import MobileAppointmentSheet from "@/features/booking/components/MobileAppointmentSheet";
import { useAppointmentSheetViewport } from "@/features/booking/components/useMobileBookingSheet";
import BookingAccessDialogs from "@/features/booking/components/BookingAccessDialogs";
import useDesign20Booking from "@/features/booking/design20/useDesign20Booking";
import { design20RequestedSelection } from "@/features/booking/design20/model";
import { appointmentPricing } from "@/features/booking/design17/pricing";
import type { BookingDoctorSummary } from "@/features/booking/types";
import type { AppointmentSelection } from "@/features/booking/design7/model";
import { getDesign20BookingDoctor, getDesign20ProfileDoctor } from "@/features/search/design20Directory";
import type { ConsultationMode, DoctorListingItem } from "@/features/search/doctorListing";
import { duration, ease } from "@/lib/motion";
import styles from "./DoctorProfileBooking.module.css";
import { BookingBackdrop, BookingFocusGlow } from "@/features/booking/components/BookingFocus";
import useProfileBookingModal from "./useProfileBookingModal";

export interface ProfileBookingRequest { id: number; mode: ConsultationMode; hospital: string }

interface Props { bookingRequest?: ProfileBookingRequest; openRequest?: number; doctor: DoctorListingItem; initialMode: ConsultationMode; date: string; returnTo: string; tone?: "light" | "dark" }

export default function DoctorProfileBooking({ doctor, initialMode, date, returnTo, tone = "light", bookingRequest, openRequest = 0 }: Props) {
  const params = useSearchParams();
  const resume = params.get("booking") === doctor.id && params.get("bookingResume") === "1";
  const [started, setStarted] = useState(resume);
  const [expanded, setExpanded] = useState(resume);
  const [highlightOpening, setHighlightOpening] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const action = useRef<HTMLButtonElement>(null);
  const editAction = useRef<HTMLButtonElement>(null);
  const dock = useRef<HTMLElement>(null);
  const externalTrigger = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const mobile = useAppointmentSheetViewport();
  const bookingDoctor = getDesign20BookingDoctor(doctor.id);
  const available = !!bookingDoctor && Object.values(doctor.modes).some(Boolean);
  const id = useId();
  useProfileBookingModal(expanded && !mobile && !authOpen, dock);
  useEffect(() => {
    if (!bookingRequest || !available) return;
    setStarted(true);
    setHighlightOpening(true);
    setExpanded(true);
  }, [bookingRequest, available]);
  const open = useCallback(() => {
    const focused = document.activeElement;
    externalTrigger.current = focused instanceof HTMLElement && !dock.current?.contains(focused) ? focused : null;
    setStarted(true);
    setHighlightOpening(true);
    setExpanded(true);
  }, []);
  // A hero request only opens the picker; it must not reset an existing slot.
  useEffect(() => {
    if (openRequest && available) open();
  }, [openRequest, available, open]);
  const restoreFocus = useCallback(() => {
    requestAnimationFrame(() => {
      const target = externalTrigger.current?.isConnected ? externalTrigger.current : editAction.current ?? action.current;
      target?.focus({ preventScroll: true });
      externalTrigger.current = null;
    });
  }, []);
  const close = () => {
    setHighlightOpening(false);
    setExpanded(false);
    if (!mobile) restoreFocus();
  };
  const cancelBooking = () => {
    setStarted(false);
    setAuthOpen(false);
    close();
    if (mobile) restoreFocus();
  };
  return <>
    <BookingBackdrop open={expanded && !mobile} suspended={authOpen} onDismiss={close} />
    <motion.aside ref={dock} className={styles.dock} layoutRoot data-booking-focus data-profile-booking data-expanded={expanded} data-started={started} data-bookable={available} data-tone={tone}
    hidden={mobile && expanded}
    role={expanded && !mobile ? "dialog" : undefined} aria-modal={(expanded && !mobile) || undefined} tabIndex={-1}
    onKeyDown={event => {
      if (event.key === "Escape" && !event.defaultPrevented && expanded && !document.querySelector(':popover-open, dialog[open], [role="dialog"][aria-modal="true"]:not([data-profile-booking])')) {
        event.preventDefault(); close();
      }
    }}
    aria-label={`Book an appointment with ${doctor.name}`}>
    <motion.div className={styles.animatedSurface} layout={!reduced} layoutAnchor={{ x: 0, y: 1 }} style={{ originY: 1 }}
      transition={{ layout: { duration: reduced ? 0 : duration.emphasis, ease: ease.out } }}>
    {expanded ? highlightOpening && <BookingFocusGlow /> : <span className={styles.bookingAccent} aria-hidden="true">
      <span className={styles.accentGlow}><span className={styles.accentTrack} /></span>
      <span className={styles.accentStroke}><span className={styles.accentTrack} /></span>
    </span>}
    <div className={styles.surface}>
    {started && bookingDoctor ? <BookingControls doctor={bookingDoctor}
      initialSelection={design20RequestedSelection(bookingDoctor, new URLSearchParams({ mode: bookingRequest?.mode ?? initialMode, hospital: bookingRequest?.hospital ?? doctor.hospital, ...(date ? { date } : {}) }))}
      returnTo={returnTo} bookingRequest={bookingRequest} resume={resume} expanded={expanded} mobile={mobile} open={open} close={close} cancelBooking={cancelBooking} restoreFocus={restoreFocus} action={action} editAction={editAction} panelId={id} onAuthChange={setAuthOpen} />
      : <motion.div layout={reduced ? false : "position"} layoutId={`${id}-summary`} className={styles.summary} data-appointment-summary>
        <div className={styles.summaryDetails}>
          <Price fee={doctor.fee} />
          {available && <button type="button" className={styles.summaryPrompt} onClick={open} aria-expanded={false} aria-controls={id}><BookingActionLabel>Choose date &amp; time</BookingActionLabel></button>}
        </div>
        <div className={styles.actionGroup}>{available && <CallAction />}{available ? <button ref={action} type="button" className={styles.primary} onClick={open} aria-expanded={false} aria-controls={id}>Book appointment</button>
          : <a href="tel:08067506836" className={styles.primary}>Contact hospital</a>}</div>
      </motion.div>}
    </div>
    </motion.div>
  </motion.aside></>;
}

function CallAction() {
  return <a className={styles.callAction} href="tel:08067506836" aria-label="Call hospital at 08067506836 to book an appointment" title="Call to book an appointment"><Phone aria-hidden />Call hospital</a>;
}

function Price({ fee }: { fee: string }) {
  const priced = /\d/.test(fee);
  return <div className={styles.price}><strong>{priced ? appointmentPricing(fee).base : "Confirm fee"}</strong>{priced && <span>onwards</span>}</div>;
}

function BookingControls({ doctor, initialSelection, returnTo, bookingRequest, resume, expanded, mobile, open, close, cancelBooking, restoreFocus, action, editAction, panelId, onAuthChange }: {
  doctor: BookingDoctorSummary; initialSelection: AppointmentSelection; returnTo: string; bookingRequest?: ProfileBookingRequest; resume: boolean;
  expanded: boolean; mobile: boolean; open: () => void; close: () => void; cancelBooking: () => void; restoreFocus: () => void; action: RefObject<HTMLButtonElement | null>; editAction: RefObject<HTMLButtonElement | null>; panelId: string;
  onAuthChange: (open: boolean) => void;
}) {
  const flow = useDesign20Booking(doctor, { initialSelection, returnTo, inline: true, preserveEntry: true, resume, onCancelBooking: cancelBooking });
  const heading = useRef<HTMLHeadingElement>(null);
  const continuationRequested = useRef(false);
  const accessOpen = flow.phase === "auth" || flow.memberPickerOpen;
  useEffect(() => { onAuthChange(accessOpen); }, [accessOpen, onAuthChange]);
  const { selection } = flow.draft;
  const continueBooking = () => {
    continuationRequested.current = true;
    flow.continueBooking();
  };
  useEffect(() => {
    // Validation can reject a saved slot, including after signing in. Reveal
    // the existing notice and choices rather than leaving feedback hidden.
    if (!continuationRequested.current || flow.phase !== "slots" || !(flow.notice || flow.draft.needsReplacementTime)) return;
    continuationRequested.current = false;
    if (!expanded) open();
  }, [expanded, flow.phase, flow.notice, flow.draft.needsReplacementTime, open]);
  useEffect(() => {
    if (expanded && flow.loaded && flow.isUserLoggedIn && !resume && !(flow.draft.needsReplacementTime && !flow.slotsLocked)) flow.openMemberSelection();
    // Opening this panel starts patient selection; closing the patient dialog
    // does not immediately reopen it. A return from summary retains the choice.
  }, [expanded, flow.loaded]);
  const appliedRequest = useRef<number | null>(null);
  useEffect(() => {
    if (!bookingRequest || !flow.loaded || flow.busy || appliedRequest.current === bookingRequest.id) return;
    const locations = doctor.locations?.length ? doctor.locations : [{ name: doctor.hospital }];
    if (!locations.some(location => location.name === bookingRequest.hospital)) return;
    appliedRequest.current = bookingRequest.id;
    const sameContext = selection.hospital === bookingRequest.hospital && selection.mode === bookingRequest.mode;
    flow.selectTime({ ...selection, hospital: bookingRequest.hospital, mode: bookingRequest.mode, time: sameContext ? selection.time : "" });
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }, [bookingRequest, doctor, flow, selection]);
  const selectedDoctor = getDesign20ProfileDoctor(doctor.id, new URLSearchParams({ hospital: selection.hospital }));
  const selectedFee = getAppointmentFee(selectedDoctor?.fee ?? doctor.fee, selection);
  useEffect(() => {
    if (expanded) heading.current?.focus({ preventScroll: true });
  }, [expanded]);
  const panel = <AppointmentBookingPanel
      inMobileSheet={mobile && expanded} showDoctorImage id={panelId} doctor={doctor} selection={selection} now={flow.now}
      member={flow.draft.patients.find(entry => entry.id === flow.draft.selectedPatientId)} memberFeedback={flow.memberFeedback} onMemberChange={() => flow.openMemberSelection("change-member")}
      slotGate={!flow.isUserLoggedIn ? { onUnlock: flow.continueBooking } : undefined}
      loaded={flow.loaded} notice={flow.notice} needsReplacementTime={flow.draft.needsReplacementTime}
      autoSelectFirst={!flow.slotsLocked && flow.phase === "slots" && !flow.busy && !flow.expired}
      onChange={flow.selectTime}
      price={/\d/.test(selectedFee) ? appointmentPricing(selectedFee).base : "Confirm fee"}
      showOnwards={/\d/.test(selectedFee)}
      busy={flow.busy} disabled={!flow.loaded || !selection.time || flow.busy || flow.expired}
      onContinue={continueBooking} onClose={close} onOpen={open} expanded={expanded}
      headingRef={heading} actionRef={action} editActionRef={editAction}
      secondaryAction={<CallAction />}
    />;
  return <BookingAccessDialogs flow={flow}>{covered => <>
    {(!mobile || !expanded) && panel}
    <AnimatePresence onExitComplete={() => {
      if (mobile && !expanded) restoreFocus();
    }}>
      {mobile && expanded && <MobileAppointmentSheet changingMember={flow.phase === "change-member"} key="mobile-slots" labelledBy={`${panelId}-heading`} onClose={close} suspended={covered}>
        {panel}
      </MobileAppointmentSheet>}
    </AnimatePresence>
  </>}</BookingAccessDialogs>;
}
