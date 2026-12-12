"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { LayoutGroup, motion, useIsPresent, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import { BookingBackdrop, BookingFocusGlow } from "./BookingFocus";
import MobileAppointmentSheet from "./MobileAppointmentSheet";
import useBookingFocus from "./useBookingFocus";
import useCardDialogMotion, { BookingTriggerMotionContext } from "./useCardDialogMotion";
import styles from "./AppointmentSlotDialog.module.css";

import type { BookingButtonOrigin } from "../designA/sourceReveal";

interface Props {
  buttonOrigin?: BookingButtonOrigin;
  children: ReactNode;
  mobile: boolean;
  doctorId: string;
  labelledBy: string;
  onClose: () => void;
  suspended?: boolean;
  changingMember?: boolean;
  showingMembers?: boolean;
  glowReplay?: number;
  sourceCardRef?: RefObject<HTMLDivElement | null>;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

export default function AppointmentSlotDialog(props: Props) {
  const { mobile, children, labelledBy, onClose, suspended, sourceCardRef, returnFocusRef } = props;
  useEffect(() => {
    const trigger = returnFocusRef?.current ?? sourceCardRef?.current?.querySelector<HTMLElement>("[data-book-doctor]");
    if (!trigger) return;
    // Presence retains the dialog after close. Restore focus after its actual
    // unmount, when native dialogs and the background inert lease have released.
    return () => {
      requestAnimationFrame(() => {
        if (trigger.isConnected && document.activeElement === document.body
          && !document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) {
          trigger.focus({ preventScroll: true });
        }
      });
    };
  }, [sourceCardRef, returnFocusRef]);
  if (mobile) return <MobileAppointmentSheet cardFooter changingMember={props.changingMember} labelledBy={labelledBy} onClose={onClose} suspended={suspended}>
    {children}
  </MobileAppointmentSheet>;
  // A member form can change steps without rendering the surrounding card.
  return <LayoutGroup id={labelledBy}><DesktopDialog {...props} /></LayoutGroup>;
}

function DesktopDialog({ children, doctorId, labelledBy, onClose, suspended, showingMembers, glowReplay, sourceCardRef, buttonOrigin }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const movingFromTrigger = useCardDialogMotion(frame, stage, sourceCardRef, buttonOrigin);
  const surface = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const present = useIsPresent();
  useBookingFocus(!suspended, surface);
  useEffect(() => {
    if (present && !suspended) {
      surface.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    }
  }, [present, suspended, showingMembers]);

  return createPortal(
    <div className={styles.layer} data-design-a-booking-layer>
      <BookingBackdrop open={present} onDismiss={() => { if (!suspended) onClose(); }} />
      <motion.div ref={frame} className={styles.positioner} data-centered-booking
        inert={suspended || !present || undefined} aria-hidden={suspended || undefined}
        layout={!movingFromTrigger && !suspended && !reduced} layoutDependency={showingMembers ? undefined : "slots"} initial={false}
        animate={{ opacity: suspended ? 0 : 1 }}
        transition={{ duration: reduced ? 0 : duration.base, layout: { duration: duration.emphasis, ease: ease.out } }}>
        <div className={styles.stage} ref={stage} data-slot-morph-stage>
          <div className={styles.surface} data-booking-morph-surface aria-hidden="true" />
          {!showingMembers && !suspended && <div className={styles.perimeter} aria-hidden="true">
            <BookingFocusGlow key={glowReplay} />
          </div>}
          <motion.article layout={!movingFromTrigger && showingMembers !== undefined && !reduced && !suspended ? "position" : false}
            layoutDependency={showingMembers} ref={surface} className={styles.content} data-booking-focus data-lenis-prevent data-design-a-booking={doctorId}
            inert={!present || undefined}
            role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1}
            initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: reduced ? 0 : duration.fast } }}
            transition={{ duration: reduced ? 0 : duration.base, delay: reduced ? 0 : duration.instant, ease: ease.out }}
            onKeyDown={event => {
              if (event.key === "Escape" && !event.defaultPrevented && !document.querySelector(':popover-open:not([data-slot-preview-switch]), dialog[open], [role="dialog"][aria-modal="true"]:not([data-booking-focus])')) {
                event.preventDefault();
                onClose();
              }
            }}>
            <BookingTriggerMotionContext.Provider value={movingFromTrigger}>{children}</BookingTriggerMotionContext.Provider>
          </motion.article>
        </div>
      </motion.div>
    </div>, document.body);
}
