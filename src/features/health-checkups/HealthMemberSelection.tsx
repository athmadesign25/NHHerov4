"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";
import MemberSelection, { type MemberSelectionFlow, type MemberPickerHost } from "@/features/booking/shared/BookingMemberDialog";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import BookingAvatar from "@/features/booking/shared/BookingAvatar";
import MemberAvatar from "@/features/booking/shared/MemberAvatar";
import { dismissBookingSheet } from "@/features/booking/shared/dismissBookingSheet";
import AppointmentPatientRow from "@/features/booking/shared/AppointmentPatientRow";
import { patientAvatar } from "@/features/booking/shared/patients";
import { asSavedPatient, chooseBookingMember, getBookingMemberSelection, getServerBookingMemberSelection, rememberBookingMembers, subscribeBookingMembers } from "@/features/booking/shared/memberSelection";
import { sessionAccount } from "@/features/booking/shared/sessionAccount";
import type { AuthIdentity } from "@/features/booking/shared/types";
import type { HealthCartLayout } from "./healthDesigns";
import { useHealthMember } from "./HealthMemberContext";
import HealthDialog from "./HealthDialog";
import page from "./HealthCheckups.module.css";
import styles from "./HealthMemberSelection.module.css";

interface Props {
  identity?: AuthIdentity;
  host?: MemberPickerHost;
  cartLayout?: HealthCartLayout;
  hasCart?: boolean;
  onSelected?: (id: string) => void;
  onDismiss?: () => void;
}

export default function HealthMemberSelection({ identity, hasCart, onSelected, onDismiss, host, cartLayout }: Props) {
  const { confirmMember } = useHealthMember();
  const [expanded, setExpanded] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [linkedId, setLinkedId] = useState<string | null>(null);
  // Stage the choice while the picker animates or shows the MRN confirmation.
  // Publishing a different member to the store clears that member's predecessor's cart.
  const choice = useRef<string | null>(null);
  const preference = useSyncExternalStore(subscribeBookingMembers, getBookingMemberSelection, getServerBookingMemberSelection);
  const members = useMemo(() => preference.members.map(asSavedPatient), [preference.members]);
  const selected = members.find(member => member.id === preference.selectedId);
  const open = Boolean(onDismiss) || expanded;

  function resetChoice() {
    choice.current = null;
    setConfirmId(null);
    setLinkedId(null);
  }

  function close() {
    resetChoice();
    setExpanded(false);
    onDismiss?.();
  }

  function commit() {
    if (!choice.current || getBookingMemberSelection().confirmed) return;
    const selectedId = choice.current;
    chooseBookingMember(selectedId);
    confirmMember();
    resetChoice();
    setExpanded(false);
    onSelected?.(selectedId);
  }

  const flow: MemberSelectionFlow = {
    draft: { identity: identity ?? sessionAccount(), patients: members, selectedPatientId: linkedId ?? preference.selectedId },
    busy: Boolean(preference.confirmed),
    selectPatient: id => { choice.current = id; },
    addPatient: (patient, registrationFeeDue = true, id = crypto.randomUUID()) => {
      if (getBookingMemberSelection().confirmed) return null;
      rememberBookingMembers([{ id, patient, registrationFeeDue }]);
      choice.current = id;
      setLinkedId(id);
      return id;
    },
  };

  const picker = <>
    {open && !confirmId && <MemberSelection host={host} flow={flow} selectedId={preference.selectedId} onClose={close}
      onContinue={() => {
        if (hasCart && preference.selectedId && preference.selectedId !== choice.current) setConfirmId(choice.current);
        else commit();
      }} />}
    {open && confirmId && <HealthDialog title="Change booking member?" onClose={close}>
      <p className={page.dialogSub}>Your cart will be cleared. Choose packages or tests again for {members.find(member => member.id === confirmId)?.patient.name}.</p>
      <div className={page.modalActions}>
        <button type="button" className={page.textButton} onClick={event => dismissBookingSheet(event.currentTarget.closest("dialog"), close)}><BookingActionLabel>Keep current member</BookingActionLabel></button>
        <button type="button" className={page.primary} onClick={commit}>Change member</button>
      </div>
    </HealthDialog>}
  </>;

  return <section className={host ? undefined : cartLayout ? styles.headerMember : styles.compact} aria-label="Booking member">
    {!onDismiss && selected && (cartLayout === "centred" ? <div className={styles.patientBand}>
      <BookingAvatar src={patientAvatar(selected)} name={selected.patient.name} colorfulInitials />
      <AppointmentPatientRow inHeader patient={selected.patient} changeLabel="Change member" onChange={() => setExpanded(true)} />
    </div> : <button type="button" className={cartLayout ? styles.memberAction : styles.trigger} aria-expanded={open} aria-haspopup="dialog" aria-label={`Booking for ${selected.patient.name}. Change member`} onClick={() => setExpanded(true)}>
      <MemberAvatar src={patientAvatar(selected)} name={selected.patient.name}
        size={cartLayout === "drawer" ? 24 : 32} className={cartLayout === "drawer" ? styles.drawerAvatar : styles.avatar} />
      <span title={selected.patient.name} className={cartLayout ? styles.memberName : undefined}><strong>{selected.patient.name}</strong></span>
      {cartLayout ? <BookingActionLabel className={styles.change}>Change member</BookingActionLabel> : <ChevronDown size={16} aria-hidden className={styles.chevron} data-open={open} />}
    </button>)}
    {expanded && !onDismiss ? createPortal(picker, document.body) : picker}
  </section>;
}
