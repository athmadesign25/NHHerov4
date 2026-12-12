"use client";

import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";

import { useEffect, useId, useRef, useState } from "react";
import { CircleAlert } from "lucide-react";
import JourneyHeading from "@/components/ui/JourneyHeading";
import BookingActionDock from "@/features/booking/shared/BookingActionDock";
import useBookingSurfaceEntrance from "@/features/booking/shared/useBookingSurfaceEntrance";
import HealthSlotPicker from "./HealthSlotPicker";
import type { SavedPatient } from "@/features/booking/shared/types";
import { getHealthSlots, healthEligibilityMessage, type HealthFacility, type HealthItem } from "./catalog";
import { guidedPaymentStyles, guidedSummaryStyles } from "@/features/booking/shared/paymentStyles";
import HealthVisitDetails from "./HealthVisitDetails";
import HealthPaymentDetails from "./HealthPaymentDetails";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import styles from "./HealthCheckout.module.css";
import HealthCheckoutBenefits, { type HealthCheckoutBenefitsProps } from "./HealthCheckoutBenefits";

export interface HealthCheckoutProps extends HealthCheckoutBenefitsProps {
  items: HealthItem[];
  facility: HealthFacility;
  members: SavedPatient[];
  memberId: string | null;
  date: string;
  time: string;
  onSlotChange: (date: string, time: string) => void;
  paymentOpen: boolean;
  onBack: () => void;
  onRemove: (id: string) => void;
  onPay: () => void;
  paymentError?: string;
}

export default function HealthCheckout({ items, facility, members, memberId, date, time, onSlotChange, paymentOpen, onBack, onRemove, onPay, paymentError, pricing, benefits, onBenefitsChange, busy }: HealthCheckoutProps) {
  const id = useId();
  const entrance = useBookingSurfaceEntrance();
  const [slotOpen, setSlotOpen] = useState(false);
  const scheduledItem = items.find(item => item.requiresSlot);
  const needsSlot = Boolean(scheduledItem);
  const slots = needsSlot ? getHealthSlots(date) : [];
  const heading = useRef<HTMLHeadingElement>(null);
  const total = pricing.amounts.total;
  const selectedMember = members.find(member => member.id === memberId);
  const validMember = !!selectedMember;
  const eligibilityError = selectedMember ? healthEligibilityMessage(items, selectedMember.patient) : null;
  const needsTime = needsSlot && !slots.includes(time);
  const actionLabel = needsTime ? "Choose a visit time" : total === 0 ? "Confirm booking" : "Pay online";
  const [benefitOpen, setBenefitOpen] = useState(false);

  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);

  return <div className={styles.checkout}>
    <header className={guidedSummaryStyles.intro}>
      <Breadcrumbs theme="light" placement="page-heading" items={[
        { label: "Home", href: "/" },
        { label: "Health checkups", href: `/health-checkups?hospital=${encodeURIComponent(facility.id)}`, onNavigate: onBack },
        { label: "Booking summary" },
      ]} />
      <div><JourneyHeading ref={heading} tabIndex={-1}>Complete your booking</JourneyHeading>
        <p>Review your checkup and complete your booking.</p>
      </div>
    </header>
    <div ref={entrance} className={guidedSummaryStyles.layout} data-summary-design="5" data-booking-dock-frame>
      <section className={guidedSummaryStyles.appointmentGroup} aria-labelledby={`${id}-visit`}>
        <div className={styles.detailsHeading}>
          <h2 id={`${id}-visit`}>Checkup details</h2>
          <button type="button" className={guidedSummaryStyles.textAction} onClick={onBack}><BookingActionLabel>Add more</BookingActionLabel></button>
        </div>
        <HealthVisitDetails items={items} facility={facility} member={selectedMember} date={date} time={needsTime ? "" : time}
          onChooseTime={() => setSlotOpen(true)} onRemove={onRemove} />
        {eligibilityError && <div className={styles.memberError} role="alert"><CircleAlert size={18} aria-hidden /><div><p>{eligibilityError}</p><button type="button" className={styles.textButton} onClick={onBack}><BookingActionLabel>Change package</BookingActionLabel></button></div></div>}
      </section>
      <aside className={guidedSummaryStyles.payment} aria-label="Benefits and payment">
        <HealthCheckoutBenefits pricing={pricing} benefits={benefits} onBenefitsChange={onBenefitsChange} memberName={selectedMember?.patient.name} busy={busy} onDialogChange={setBenefitOpen} />
        <HealthPaymentDetails pricing={pricing}>
          {paymentError && <p className={styles.paymentError} role="alert">{paymentError}</p>}
          <BookingActionDock label="Complete booking" context="Total payable" value={pricing.total} obscured={slotOpen || paymentOpen || benefitOpen}>
            <div className={guidedPaymentStyles.footer}>
              <div className={guidedPaymentStyles.amount}><span>Total payable</span><strong>{pricing.total}</strong></div>
              <div className={guidedPaymentStyles.controls}><div className={guidedPaymentStyles.choices}>
                <button type="button" className={guidedSummaryStyles.primary} disabled={busy || !items.length || !validMember || !!eligibilityError} onClick={needsTime ? () => setSlotOpen(true) : onPay}>
                  {busy ? "Confirming…" : actionLabel}
                </button>
              </div></div>
            </div>
          </BookingActionDock>
        </HealthPaymentDetails>
      </aside>
    </div>
    {slotOpen && scheduledItem && <HealthSlotPicker item={scheduledItem} centre={facility.name} initialDate={date} initialTime={time}
      onClose={() => setSlotOpen(false)} onSave={(day, slot) => { onSlotChange(day, slot); setSlotOpen(false); }} />}
  </div>;
}
