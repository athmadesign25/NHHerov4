"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { motion, useIsPresent, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import { BookingBackdrop } from "./BookingFocus";
import useBookingFocus from "./useBookingFocus";
import styles from "./MobileAppointmentSheet.module.css";

/** Phone-only shell. Its owner retains the booking state and return navigation. */
export default function MobileAppointmentSheet({ children, labelledBy, onClose, suspended = false, sourceCardRef, cardFooter = false }: {
  children: ReactNode;
  labelledBy: string;
  onClose: () => void;
  suspended?: boolean;
  cardFooter?: boolean;
  sourceCardRef?: RefObject<HTMLDivElement | null>;
}) {
  const surface = useRef<HTMLElement>(null);
  const present = useIsPresent();
  const reduced = useReducedMotion();
  // Retain the focus/scroll lease through the exit animation.
  useBookingFocus(!suspended, surface);
  useLayoutEffect(() => {
    const button = sourceCardRef?.current?.querySelector<HTMLElement>("[data-book-doctor]");
    const sheet = surface.current;
    if (!button || !sheet) return;
    const syncWidth = () => {
      const width = button.getBoundingClientRect().width;
      if (width > 0) sheet.style.setProperty("--listing-book-action-width", `${width}px`);
    };
    syncWidth();
    const observer = new ResizeObserver(syncWidth);
    observer.observe(button, { box: "border-box" });
    return () => observer.disconnect();
  }, [sourceCardRef]);
  useEffect(() => {
    if (present && !suspended) surface.current?.querySelector<HTMLElement>("[data-appointment-header] h2")?.focus({ preventScroll: true });
  }, [present, suspended]);

  return createPortal(<>
    <BookingBackdrop open={present} onDismiss={() => { if (!suspended) onClose(); }} />
    <motion.section ref={surface} className={styles.sheet} data-booking-focus data-lenis-prevent data-mobile-appointment-sheet data-card-footer={cardFooter || undefined}
      role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1}
      inert={suspended || !present || undefined} aria-hidden={suspended || undefined}
      initial={reduced || suspended ? { opacity: 0 } : { y: "100%" }} animate={{ y: 0, opacity: suspended ? 0 : 1 }}
      exit={reduced ? { opacity: 0 } : { y: "100%" }}
      transition={{ duration: reduced ? 0 : duration.emphasis, ease: ease.out }}
      onKeyDown={event => {
        if (event.key === "Escape" && !event.defaultPrevented && !suspended
          && !document.querySelector(':popover-open, dialog[open], [role="dialog"][aria-modal="true"]:not([data-booking-focus])')) {
          event.preventDefault(); onClose();
        }
      }}>
      {children}
    </motion.section>
  </>, document.body);
}
