"use client";

import { getAppointmentFee } from "@/features/booking/executiveSlots";
import { useEffect, useId, useLayoutEffect, useState, useSyncExternalStore, type RefObject } from "react";
import BookingAccessDialogs from "@/features/booking/components/BookingAccessDialogs";
import { getDesign20ProfileDoctor } from "@/features/search/design20Directory";
import AppointmentBookingPanel from "@/features/booking/components/AppointmentBookingPanel";
import AppointmentSlotDialog from "@/features/booking/components/AppointmentSlotDialog";
import { useAppointmentSheetViewport } from "@/features/booking/components/useMobileBookingSheet";
import useDesign20Booking from "@/features/booking/design20/useDesign20Booking";
import MemberSelection from "@/features/booking/design20/summary5/MemberSelection";
import { appointmentPricing } from "@/features/booking/design17/pricing";
import type { BookingDoctorSummary } from "@/features/booking/types";
import type { AppointmentSelection } from "@/features/booking/design7/model";
import { acquireBookingHistoryLease } from "./bookingHistoryLease";

import type { BookingButtonOrigin } from "./sourceReveal";

interface Props {
  buttonOrigin?: BookingButtonOrigin;
  sourceCardRef?: RefObject<HTMLDivElement | null>;
  returnFocusRef?: RefObject<HTMLElement | null>;
  doctor: BookingDoctorSummary;
  initialSelection: AppointmentSelection;
  entryHospital?: string;
  returnTo: string;
  resume?: boolean;
  /** Keep the originating profile as the Back destination without changing the flow. */
  preserveEntry?: boolean;
  onClose: () => void;
  onSelectionChange?: (selection: AppointmentSelection) => void;
}

const subscribe = () => () => undefined;
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/** Design A changes only the presentation. Listing booking/history still use the existing flow. */
export default function ExpandingDoctorBooking(props: Props) {
  const mounted = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  return mounted ? <ExpandedBooking {...props} /> : null;
}

function ExpandedBooking({ doctor, entryHospital, initialSelection, returnTo, resume, preserveEntry, onClose, onSelectionChange, sourceCardRef, buttonOrigin, returnFocusRef }: Props) {
  const flow = useDesign20Booking(doctor, { initialSelection, returnTo, inline: true, resume, preserveEntry, onCancelBooking: onClose });
  const { draft } = flow;
  const mobile = useAppointmentSheetViewport();
  const id = useId();
  const [glowReplay, setGlowReplay] = useState(0);
  const choosingMember = !mobile && flow.loaded && flow.isUserLoggedIn && flow.memberPickerOpen;
  const dismiss = choosingMember ? flow.dismissMemberSelection ?? onClose : onClose;
  const selectedDoctor = getDesign20ProfileDoctor(doctor.id, new URLSearchParams({ hospital: draft.selection.hospital }));
  const pricing = appointmentPricing(getAppointmentFee(selectedDoctor?.fee ?? doctor.fee, draft.selection), draft.discountCode);

  useLayoutEffect(() => acquireBookingHistoryLease(), []);
  useEffect(() => { if (flow.loaded) onSelectionChange?.(draft.selection); }, [flow.loaded, draft.selection, onSelectionChange]);

  const memberStep = choosingMember ? <MemberSelection inline returnsToSlots flow={flow} headingId={`${id}-heading`} onClose={dismiss}
    selectedId={draft.memberSelectionComplete ? draft.selectedPatientId : null}
    onContinue={(_, message) => {
      setGlowReplay(replay => replay + 1);
      flow.finishMemberSelection(message);
    }} /> : null;

  const panel = <AppointmentBookingPanel id={id} entryHospital={entryHospital}
    memberStep={mobile ? undefined : { content: memberStep }}
    member={flow.isUserLoggedIn && draft.memberSelectionComplete ? draft.patients.find(entry => entry.id === draft.selectedPatientId) : undefined}
    memberFeedback={flow.memberFeedback} onMemberChange={() => flow.openMemberSelection("change-member")}
    inMobileSheet={mobile} showDoctorImage doctor={doctor} selection={draft.selection} now={flow.now} loaded={flow.loaded} notice={flow.notice}
    needsReplacementTime={draft.needsReplacementTime}
    autoSelectFirst={flow.loaded && flow.phase === "slots" && !flow.busy && !flow.expired}
    onChange={flow.selectTime} price={pricing.total} busy={flow.busy}
    disabled={!flow.loaded || !draft.selection.time || flow.busy || flow.expired}
    onContinue={flow.continueBooking} onClose={onClose} closeLabel="Back to doctor details" />;
  if (!flow.loaded) return null;

  return <BookingAccessDialogs flow={flow} inlineMembers={!mobile}>{covered =>
    <AppointmentSlotDialog changingMember={flow.phase === "change-member"} mobile={mobile} doctorId={doctor.id} labelledBy={`${id}-heading`}
      onClose={dismiss} suspended={covered} showingMembers={choosingMember}
      glowReplay={glowReplay} buttonOrigin={buttonOrigin} sourceCardRef={sourceCardRef} returnFocusRef={returnFocusRef}>
      {panel}
    </AppointmentSlotDialog>
  }</BookingAccessDialogs>;
}
