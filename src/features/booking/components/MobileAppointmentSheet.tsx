"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { animate, motion, useIsPresent, useMotionValue, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import { BookingBackdrop } from "./BookingFocus";
import useBookingFocus from "./useBookingFocus";
import styles from "./MobileAppointmentSheet.module.css";

/** Phone-only shell. Its owner retains the booking state and return navigation. */
export default function MobileAppointmentSheet({ children, labelledBy, onClose, suspended = false }: {
  children: ReactNode;
  labelledBy: string;
  onClose: () => void;
  suspended?: boolean;
}) {
  const surface = useRef<HTMLElement>(null);
  const offset = useMotionValue(0);
  const gesture = useRef<{ id: number; x: number; y: number; started: number } | null>(null);
  const present = useIsPresent();
  const reduced = useReducedMotion();
  // Retain the focus/scroll lease through the exit animation.
  useBookingFocus(!suspended, surface);
  useEffect(() => {
    if (present && !suspended) surface.current?.querySelector<HTMLElement>("[data-appointment-header] h2")?.focus({ preventScroll: true });
  }, [present, suspended]);

  return createPortal(<>
    <BookingBackdrop open={present} suspended={suspended} onDismiss={onClose} />
    <motion.section ref={surface} className={styles.sheet} data-booking-focus data-mobile-appointment-sheet
      role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1}
      inert={!present || suspended || undefined}
      style={{ y: offset }}
      initial={reduced ? { opacity: 0 } : { y: "100%" }} animate={{ y: 0, opacity: 1 }}
      exit={reduced ? { opacity: 0 } : { y: "100%" }}
      transition={{ duration: reduced ? 0 : duration.emphasis, ease: ease.out }}
      onKeyDown={event => {
        if (event.key === "Escape" && !event.defaultPrevented && !suspended
          && !document.querySelector(':popover-open, dialog[open], [role="dialog"][aria-modal="true"]:not([data-booking-focus])')) {
          event.preventDefault(); onClose();
        }
      }}>
      {/* Only the grab area owns the drag. Dates and times keep native scrolling. */}
      <div className={styles.grabber} aria-hidden="true"
        onPointerDown={event => {
          if (!present || suspended || !event.isPrimary || event.button !== 0) return;
          event.preventDefault();
          offset.stop();
          gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, started: event.timeStamp };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          const start = gesture.current;
          if (!start || start.id !== event.pointerId) return;
          const down = Math.max(0, event.clientY - start.y);
          if (down > Math.abs(event.clientX - start.x)) offset.set(down);
        }}
        onPointerUp={event => {
          const start = gesture.current;
          if (!start || start.id !== event.pointerId) return;
          gesture.current = null;
          event.currentTarget.releasePointerCapture(event.pointerId);
          const down = offset.get();
          const height = surface.current?.clientHeight ?? 0;
          const velocity = down / Math.max(1, event.timeStamp - start.started);
          if (!suspended && (down > height * 0.18 || (down > 32 && velocity > 0.7))) onClose();
          else animate(offset, 0, { duration: reduced ? 0 : duration.base, ease: ease.out });
        }}
        onPointerCancel={() => {
          gesture.current = null;
          animate(offset, 0, { duration: reduced ? 0 : duration.base, ease: ease.out });
        }}><span /></div>
      {children}
    </motion.section>
  </>, document.body);
}
