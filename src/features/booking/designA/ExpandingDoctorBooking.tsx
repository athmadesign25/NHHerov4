"use client";

import { getAppointmentFee } from "@/features/booking/executiveSlots";
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { LayoutGroup, motion, useIsPresent, useReducedMotion } from "framer-motion";
import BookingAccessDialogs, { BookingLoginDialog } from "@/features/booking/components/BookingAccessDialogs";
import { getDesign20ProfileDoctor } from "@/features/search/design20Directory";
import AppointmentBookingPanel from "@/features/booking/components/AppointmentBookingPanel";
import MobileAppointmentSheet from "@/features/booking/components/MobileAppointmentSheet";
import useMobileBookingSheet from "@/features/booking/components/useMobileBookingSheet";
import { BookingBackdrop, BookingFocusGlow } from "@/features/booking/components/BookingFocus";
import useBookingFocus from "@/features/booking/components/useBookingFocus";
import useDesign20Booking from "@/features/booking/design20/useDesign20Booking";
import MemberSelection from "@/features/booking/design20/summary5/MemberSelection";
import { appointmentPricing } from "@/features/booking/design17/pricing";
import type { BookingDoctorSummary } from "@/features/booking/types";
import type { AppointmentSelection } from "@/features/booking/design7/model";
import { duration, ease } from "@/lib/motion";
import { acquireBookingHistoryLease } from "./bookingHistoryLease";
import styles from "./ExpandingDoctorBooking.module.css";

interface Props {
  doctor: BookingDoctorSummary;
  initialSelection: AppointmentSelection;
  returnTo: string;
  resume?: boolean;
  onClose: () => void;
  onSelectionChange: (selection: AppointmentSelection) => void;
}

const subscribe = () => () => undefined;
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/** Design A changes only the presentation. Listing booking/history still use the existing flow. */
export default function ExpandingDoctorBooking(props: Props) {
  const mounted = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  return mounted ? <ExpandedBooking {...props} /> : null;
}

function ExpandedBooking({ doctor, initialSelection, returnTo, resume, onClose, onSelectionChange }: Props) {
  const flow = useDesign20Booking(doctor, { initialSelection, returnTo, inline: true, resume, onCancelBooking: onClose });
  const { draft } = flow;
  const reduced = useReducedMotion();
  const present = useIsPresent();
  const mobile = useMobileBookingSheet();
  const id = useId();
  const surface = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [glowReplay, setGlowReplay] = useState(0);
  const signingIn = flow.phase === "auth" && !flow.isUserLoggedIn;
  const mobileMemberOpen = mobile && flow.memberPickerOpen && flow.isUserLoggedIn;
  const choosingMember = !mobile && flow.loaded && flow.isUserLoggedIn && (flow.memberPickerOpen || flow.slotsLocked);
  const dismiss = choosingMember ? flow.dismissMemberSelection ?? onClose : onClose;
  const selectedDoctor = getDesign20ProfileDoctor(doctor.id, new URLSearchParams({ hospital: draft.selection.hospital }));
  const pricing = appointmentPricing(getAppointmentFee(selectedDoctor?.fee ?? doctor.fee, draft.selection), draft.discountCode);

  // Hold the source still until the closing surface reaches it. Releasing the
  // scroll/inert lease at exit start lets the destination move mid-transition.
  useBookingFocus(!mobile && flow.loaded && !signingIn, surface);
  useLayoutEffect(() => acquireBookingHistoryLease(), []);
  useEffect(() => { if (flow.loaded) onSelectionChange(draft.selection); }, [flow.loaded, draft.selection, onSelectionChange]);

  useEffect(() => {
    if (flow.loaded && !mobile && present && !signingIn && !choosingMember) heading.current?.focus({ preventScroll: true });
    // The listing restores focus after the source card is visible again.
  }, [flow.loaded, present, mobile, signingIn, choosingMember]);

  const memberStep = choosingMember ? <MemberSelection inline flow={flow} headingId={`${id}-heading`} onClose={dismiss}
    selectedId={draft.memberSelectionComplete ? draft.selectedPatientId : null}
    onContinue={(_, message) => {
      setGlowReplay(replay => replay + 1);
      flow.finishMemberSelection(message);
    }} /> : null;

  const panel = <AppointmentBookingPanel id={id} headingRef={heading}
    memberStep={mobile ? undefined : { content: memberStep }}
    member={draft.patients.find(entry => entry.id === draft.selectedPatientId)}
    memberFeedback={flow.memberFeedback} onMemberChange={() => flow.openMemberSelection("change-member")}
    slotGate={flow.slotsLocked ? {
      onUnlock: flow.continueBooking,
      memberRequired: flow.isUserLoggedIn,
    } : undefined}
    inMobileSheet={mobile} showDoctorImage doctor={doctor} selection={draft.selection} now={flow.now} loaded={flow.loaded} notice={flow.notice}
    needsReplacementTime={draft.needsReplacementTime}
    autoSelectFirst={!flow.slotsLocked && flow.loaded && flow.phase === "slots" && !flow.busy && !flow.expired}
    onChange={flow.selectTime} price={pricing.total} busy={flow.busy}
    disabled={!flow.loaded || !draft.selection.time || flow.busy || flow.expired}
    onContinue={flow.continueBooking} onClose={onClose} closeLabel="Back to doctor details" />;
  const login = <BookingLoginDialog flow={flow} />;

  // Resolve the opening step before exposing the picker or its login action.
  if (!flow.loaded) return null;

  if (mobile) return <>
    <MobileAppointmentSheet labelledBy={`${id}-heading`} onClose={onClose} suspended={signingIn || mobileMemberOpen}>{panel}</MobileAppointmentSheet>
    <BookingAccessDialogs flow={flow} />
  </>;

  return createPortal(<>
    <motion.div layoutRoot className={styles.layer} data-design-a-booking-layer>
    <BookingBackdrop open={present} suspended={signingIn} onDismiss={dismiss} />
      <LayoutGroup inherit="id">
        <motion.div className={styles.positioner} data-centered-booking
          layout={!reduced} layoutId={reduced ? undefined : `d20-booking-surface-${doctor.id}`}
          transition={{ layout: { duration: reduced ? 0 : duration.slow, ease: ease.out } }}>
          <div className={styles.surface} data-booking-morph-surface aria-hidden="true">
            {!choosingMember && <BookingFocusGlow key={glowReplay} />}
          </div>
          <motion.article ref={surface} className={styles.content} data-booking-focus data-design-a-booking={doctor.id}
            inert={!present || undefined}
            role="dialog" aria-modal="true" aria-labelledby={`${id}-heading`} tabIndex={-1}
            initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: reduced ? 0 : duration.fast } }}
            transition={{ duration: reduced ? 0 : duration.base, delay: reduced ? 0 : duration.instant, ease: ease.out }}
            onKeyDown={event => {
              if (event.key === "Escape" && !event.defaultPrevented && !document.querySelector(':popover-open, dialog[open], [role="dialog"][aria-modal="true"]:not([data-booking-focus])')) {
                event.preventDefault(); dismiss();
              }
            }}>
              {panel}
          </motion.article>
        </motion.div>
      </LayoutGroup>
    </motion.div>
    {login}
  </>, document.body);
}
