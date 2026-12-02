"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CalendarDays, Check, ChevronRight, MapPin, Video } from "lucide-react";
import { formatBookingDate } from "../../format";
import type { BookingDoctorSummary } from "../../types";
import MemberAvatar from "../../design17/MemberAvatar";
import { design17PatientAvatar } from "../../design17/patients";
import AppointmentEditor from "../AppointmentEditor";
import BenefitsDialog from "../BenefitsDialog";
import BenefitIcon, { SponsorMark } from "../BenefitIcon";
import { design20Pricing, HEALTH_CREDIT_BALANCE } from "../pricing";
import type useDesign20Booking from "../useDesign20Booking";
import MemberSelection from "./MemberSelection";
import PaymentDetails from "./PaymentDetails";
import { memberDescription } from "./presentation";
import styles from "./BookingSummary5.module.css";

export default function BookingSummary5({ doctor, flow, memberReviewRequest, onEditingChange }: {
  doctor: BookingDoctorSummary;
  flow: ReturnType<typeof useDesign20Booking>;
  memberReviewRequest: number;
  onEditingChange: (editing: boolean) => void;
}) {
  const { draft, busy, expired } = flow;
  const { selection } = draft;
  const id = useId();
  const memberHeading = useRef<HTMLHeadingElement>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const [reviewed, setReviewed] = useState(() => draft.stage === "payment" || draft.paymentRecovery ? memberReviewRequest : -1);
  const [editor, setEditor] = useState(false);
  const [benefits, setBenefits] = useState<"coupon" | "sponsorship" | null>(null);
  const [updated, setUpdated] = useState(false);
  const member = draft.patients.find(entry => entry.id === draft.selectedPatientId);
  const choosingMember = draft.stage !== "payment" && (!member || reviewed !== memberReviewRequest);
  const pricing = design20Pricing(doctor.fee, draft.discountCode, draft.sponsorshipId, draft.useHealthCredits);
  const locked = busy || draft.stage === "payment";
  useEffect(() => {
    onEditingChange(choosingMember || editor || Boolean(benefits));
    return () => onEditingChange(false);
  }, [choosingMember, editor, benefits, onEditingChange]);
  const completeMember = () => {
    setReviewed(memberReviewRequest);
    setBenefits(null);
    setEditor(false);
    requestAnimationFrame(() => memberHeading.current?.focus({ preventScroll: true }));
  };
  const closeEditor = () => { setEditor(false); requestAnimationFrame(() => editButton.current?.focus({ preventScroll: true })); };
  const feedback = choosingMember ? "Choose a member to continue." : editor ? "Save your appointment changes to continue." : expired || !selection.time ? "Choose an available time to continue." : undefined;

  return <>
    <div className={styles.layout} data-summary-design="5" aria-label="Booking summary">
      <div className={styles.details}>
        <section className={`${styles.card} ${styles.memberCard}`} aria-labelledby={`${id}-member`}>
          <div className={styles.sectionHeading}><h2 ref={memberHeading} tabIndex={-1} id={`${id}-member`}>Booking for</h2>{member && <span className={styles.confirmed}><Check size={14} aria-hidden />Selected member</span>}</div>
          {member && <div className={styles.identity}><MemberAvatar src={design17PatientAvatar(member)} name={member.patient.name} size={48} className={styles.avatar} /><div><h3>{member.patient.name}</h3><p>{memberDescription(member.patient)}</p></div></div>}
        </section>
        <section className={styles.card} aria-labelledby={`${id}-appointment`}>
          <div className={styles.sectionHeading}><h2 id={`${id}-appointment`}>Your appointment</h2><button ref={editButton} type="button" className={styles.textAction} disabled={locked || editor} onClick={() => { setEditor(true); setUpdated(false); }}>Edit</button></div>
          <div className={styles.identity}><MemberAvatar src={doctor.img} name={doctor.name} size={56} className={styles.doctorPhoto} /><div><h3>{doctor.name}</h3><p>{doctor.speciality}</p></div></div>
          {editor && !choosingMember ? <div className={styles.editor}><AppointmentEditor doctor={doctor} selection={selection} now={flow.now} busy={busy} onCancel={closeEditor} onSave={next => { if (flow.saveAppointment(next)) { setUpdated(true); closeEditor(); } }} /></div> : <div className={styles.appointment}>
            <div className={styles.detailRow}><span className={styles.detailIcon}>{selection.mode === "hospital" ? <MapPin size={18} aria-hidden /> : <Video size={18} aria-hidden />}</span><div><span className={styles.label}>{selection.mode === "hospital" ? "Hospital visit" : "Consultation"}</span><p>{selection.mode === "hospital" ? selection.hospital : "Video consultation"}</p></div></div>
            <div className={styles.detailRow}><span className={styles.detailIcon}><CalendarDays size={18} aria-hidden /></span><div><span className={styles.label}>Slot date & time</span><p><time dateTime={selection.date}>{formatBookingDate(selection.date, "short")}</time><span className={styles.dot}>·</span>{selection.time}</p>{updated && <small className={styles.updated} role="status">Appointment updated</small>}</div></div>
          </div>}
        </section>
      </div>
      <div className={`${styles.card} ${styles.payment}`}>
        <section aria-labelledby={`${id}-benefits`}>
          <h2 id={`${id}-benefits`}>Benefits & savings</h2>
          <div className={styles.benefits}>
            <button type="button" className={styles.benefit} data-applied={pricing.hasSponsorship || undefined} disabled={locked || choosingMember} aria-haspopup="dialog" onClick={() => setBenefits("sponsorship")}>
              {pricing.sponsorship ? <SponsorMark id={pricing.sponsorship.id} /> : <BenefitIcon kind="sponsorship" />}<span><strong>{pricing.sponsorship?.label ?? "Membership & sponsorship"}</strong><small>{pricing.hasSponsorship ? `${pricing.sponsorshipDiscount} benefit applied` : "Check benefits for this member"}</small></span><ChevronRight size={16} aria-hidden />
            </button>
            <button type="button" className={styles.benefit} data-applied={pricing.hasCoupon || undefined} disabled={locked || choosingMember} aria-haspopup="dialog" onClick={() => setBenefits("coupon")}><BenefitIcon kind="coupon" /><span><strong>{pricing.hasCoupon ? `${draft.discountCode} applied` : "Apply coupon"}</strong>{pricing.hasCoupon && <small>You save {pricing.couponDiscount}</small>}</span><ChevronRight size={16} aria-hidden /></button>
            <button type="button" className={styles.benefit} role="switch" aria-checked={Boolean(draft.useHealthCredits)} disabled={locked || choosingMember} onClick={() => flow.setUseHealthCredits(!draft.useHealthCredits)}><BenefitIcon kind="credits" /><span><strong>Use health credits</strong><small>{pricing.hasHealthCredits ? `${pricing.healthCreditsUsed} credits applied` : `${HEALTH_CREDIT_BALANCE} credits available`}</small></span><span className={styles.switch} aria-hidden><span /></span></button>
          </div>
        </section>
        <PaymentDetails pricing={pricing} mode={selection.mode} allowed={doctor.paymentMethods} busy={busy} disabled={locked || Boolean(feedback)} feedback={feedback} recovery={Boolean(draft.paymentRecovery)} onSubmit={payment => { void flow.submitReview(payment); }} onSkip={flow.skipPayment} />
      </div>
    </div>
    {choosingMember && <MemberSelection doctor={doctor} flow={flow} selectedId={reviewed >= 0 ? draft.selectedPatientId : null} onContinue={completeMember} />}
    {!choosingMember && benefits && <BenefitsDialog kind={benefits} fee={doctor.fee} discountCode={draft.discountCode} sponsorshipId={draft.sponsorshipId} memberName={member?.patient.name} onCoupon={flow.applyDiscount} onSponsorship={flow.applySponsorship} onClose={() => setBenefits(null)} busy={busy} />}
  </>;
}
