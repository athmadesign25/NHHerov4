"use client";

import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import { sameSelection } from "../../design7/model";
import { design20RegistrationDue } from "../model";

import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
import HospitalDirections from "@/features/booking/shared/HospitalDirections";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import useBookingSurfaceEntrance from "../../shared/useBookingSurfaceEntrance";
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { CalendarDays, MapPin, Video } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import type { BookingDoctorSummary } from "../../types";
import BookingAvatar from "../../shared/BookingAvatar";
import AppointmentSlotLine from "../AppointmentSlotLine";
import { design17PatientAvatar } from "../../design17/patients";
import AppointmentEditor from "../AppointmentEditor";
import BenefitsDialog from "../BenefitsDialog";
import useBookingBenefits from "../useBookingBenefits";
import { design20Pricing } from "../pricing";
import type useDesign20Booking from "../useDesign20Booking";
import MemberSelection from "./MemberSelection";
import PaymentDetails from "./PaymentDetails";
import SummaryBenefits from "./SummaryBenefits";
import MemberTransfer, { type MemberTransferOrigin } from "./MemberTransfer";
import { memberDescription } from "./presentation";
import DrawnCheck from "@/features/booking/shared/DrawnCheck";
import ExpiredSlotNotice from "../ExpiredSlotNotice";
import styles from "./BookingSummary5.module.css";

export default function BookingSummary5({ doctor, flow, memberReviewRequest, onEditingChange }: {
  doctor: BookingDoctorSummary;
  flow: ReturnType<typeof useDesign20Booking>;
  memberReviewRequest: number;
  onEditingChange?: (editing: boolean) => void;
}) {
  const { draft, busy, expired } = flow;
  const { selection } = draft;
  const id = useId();
  const container = useBookingSurfaceEntrance();
  const memberHeading = useRef<HTMLHeadingElement>(null);
  const memberIdentity = useRef<HTMLDivElement>(null);
  const [transfer, setTransfer] = useState<MemberTransferOrigin>();
  const editButton = useRef<HTMLButtonElement>(null);
  const expiredSlotButton = useRef<HTMLButtonElement>(null);
  const [reviewed, setReviewed] = useState(() => draft.memberSelectionComplete || draft.stage === "payment" || draft.paymentRecovery ? memberReviewRequest : -1);
  const [editor, setEditor] = useState(false);
  const [updated, setUpdated] = useState(false);
  const [memberFeedback, setMemberFeedback] = useState("");
  const dismissMemberFeedback = useCallback(() => setMemberFeedback(""), []);
  const reducedMotion = useReducedMotion();
  const member = draft.patients.find(entry => entry.id === draft.selectedPatientId);
  const choosingMember = draft.stage !== "payment" && (!member || reviewed !== memberReviewRequest);
  const pricing = design20Pricing(doctor.fee, draft.discountCode, draft.sponsorshipId, draft.useHealthCredits, design20RegistrationDue(draft));
  const { benefits, setBenefits, toggleCredits } = useBookingBenefits(flow, pricing);
  const locked = busy || draft.stage === "payment";
  useEffect(() => {
    if (!onEditingChange) return;
    onEditingChange(choosingMember || editor || Boolean(benefits));
    return () => onEditingChange(false);
  }, [choosingMember, editor, benefits, onEditingChange]);
  useEffect(() => {
    if (!updated) return;
    const timeout = window.setTimeout(() => setUpdated(false), 4000);
    return () => window.clearTimeout(timeout);
  }, [updated]);
  const completeTransfer = useCallback(() => {
    setTransfer(undefined);
    memberHeading.current?.focus({ preventScroll: true });
  }, []);
  const completeMember = (origin?: MemberTransferOrigin, feedback = "") => {
    setMemberFeedback(feedback);
    setTransfer(origin);
    setReviewed(memberReviewRequest);
    setBenefits(null);
    setEditor(false);
    if (!origin) requestAnimationFrame(() => memberHeading.current?.focus({ preventScroll: true }));
  };
  const closeEditor = useCallback(() => { setEditor(false); }, []);
  const feedback = choosingMember ? "Choose a member to continue." : editor ? "Confirm your appointment changes to continue." : expired || !selection.time ? "Choose an available time to continue." : undefined;

  return <>
    <MotionConfig reducedMotion="user" transition={{ duration: duration.emphasis, ease: ease.out }}>
    <LayoutGroup id={id}>
    <div ref={container} className={styles.layout} data-summary-design="5" data-booking-dock-frame aria-label="Booking summary">
      <section className={styles.appointmentGroup} aria-labelledby={`${id}-appointment-heading`}>
        <h2 id={`${id}-appointment-heading`}>Appointment details</h2>
        <motion.div className={styles.details} layout={reducedMotion ? false : "size"}>
        <motion.div className={styles.detailItems} layout={reducedMotion ? false : "position"}>
        {member && <div ref={memberIdentity} className={styles.identity} data-transferring={Boolean(transfer) || undefined}><BookingAvatar src={design17PatientAvatar(member)} name={member.patient.name} colorfulInitials /><div><h3 className={styles.value} ref={memberHeading} tabIndex={-1}><span className={styles.srOnly}>Booking for </span>{member.patient.name}</h3><p className={styles.supporting}>{memberDescription(member.patient)}</p></div></div>}
        <div className={styles.identity}><BookingAvatar src={doctor.img} name={doctor.name} kind="doctor" /><div><h3 className={styles.value}>{doctor.name}</h3><p className={styles.supporting}>{doctor.speciality}</p></div></div>
        <div className={styles.detailRow} data-summary-location={selection.mode}>
          <span className={styles.detailIcon}>{selection.mode === "hospital" ? <MapPin size={20} aria-hidden /> : <Video size={20} aria-hidden />}</span>
          <div><p className={styles.value}>{selection.mode === "hospital" ? <ClinicLocationName location={selection.hospital} directions={<HospitalDirections location={selection.hospital} />} /> : "Video consultation"}</p></div>
        </div>
        <div className={styles.detailRow} data-summary-slot data-slot-expired={expired || undefined}>
          <span className={styles.detailIcon}><CalendarDays size={20} aria-hidden /></span>
          <div className={styles.slotCopy}>
            <AppointmentSlotLine selection={selection}>
              <div className={styles.editAction}>
                {!expired && <button ref={editButton} type="button" className={styles.textAction} aria-label="Edit slot" aria-haspopup="dialog" aria-expanded={editor} disabled={locked || editor} onClick={() => { setEditor(true); setUpdated(false); }}><BookingActionLabel>Edit slot</BookingActionLabel></button>}
                <span className={styles.srOnly} role="status" aria-atomic="true">{updated ? "Appointment updated" : ""}</span>
              </div>
            </AppointmentSlotLine>
            {expired && <ExpiredSlotNotice buttonRef={expiredSlotButton} onSelectSlot={() => { setUpdated(false); setEditor(true); }} />}
          </div>
          <div className={styles.updateStatus} aria-hidden="true">
              <AnimatePresence>
                {updated && <motion.small className={styles.updated}
                  initial={reducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0 : duration.base, ease: ease.out }}>
                  <motion.span className={styles.updatedTick} aria-hidden
                    initial={reducedMotion ? false : { scale: 0.8 }} animate={{ scale: 1 }}
                    transition={{ duration: reducedMotion ? 0 : duration.emphasis, ease: ease.spring }}>
                    <DrawnCheck size={14} />
                  </motion.span>
                  Appointment updated
                </motion.small>}
              </AnimatePresence>
          </div>
        </div>

        </motion.div>
        </motion.div>
      </section>
      <div className={styles.payment}>
        <SummaryBenefits pricing={pricing} discountCode={draft.discountCode} useHealthCredits={Boolean(draft.useHealthCredits)} disabled={locked || choosingMember} onOpen={setBenefits} onToggleCredits={toggleCredits} />
        <PaymentDetails pricing={pricing} mode={selection.mode} allowed={doctor.paymentMethods} busy={busy} disabled={locked || Boolean(feedback)} obscured={choosingMember || editor || Boolean(benefits) || draft.stage === "payment"} feedback={feedback} memberFeedback={memberFeedback} onDismissMemberFeedback={dismissMemberFeedback} recovery={Boolean(draft.paymentRecovery)} onSubmit={payment => { void flow.submitReview(payment); }} />
      </div>
    </div>
    </LayoutGroup>
    </MotionConfig>
    <AnimatePresence>
      {editor && !choosingMember && <AppointmentEditor key="slot-editor" returnFocusRef={expired ? expiredSlotButton : editButton} member={member} doctor={doctor} selection={selection} now={flow.now} busy={busy} onCancel={closeEditor} onSave={next => {
        if (!flow.saveAppointment(next)) return false;
        setUpdated(!sameSelection(selection, next));
        closeEditor();
        return true;
      }} />}
    </AnimatePresence>
    {transfer && member && !choosingMember && <MemberTransfer origin={transfer} member={member} destination={memberIdentity} onComplete={completeTransfer} />}
    {choosingMember && <MemberSelection flow={flow} selectedId={reviewed >= 0 ? draft.selectedPatientId : null} onContinue={completeMember} />}
    {!choosingMember && benefits && <BenefitsDialog kind={benefits} fee={doctor.fee} discountCode={draft.discountCode} sponsorshipId={draft.sponsorshipId} memberName={member?.patient.name} onCoupon={flow.applyDiscount} onSponsorship={flow.applySponsorship} onClose={() => setBenefits(null)} busy={busy} />}
  </>;
}
