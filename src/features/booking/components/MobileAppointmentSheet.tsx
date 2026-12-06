"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { motion, useIsPresent, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import { bookingScreenReady } from "../shared/bookingScreenMotion";
import useBookingFocus from "./useBookingFocus";
import styles from "./MobileAppointmentSheet.module.css";

/** Phone-only shell. Its owner retains the booking state and return navigation. */
export default function MobileAppointmentSheet({ children, labelledBy, onClose, suspended = false, changingMember = false, sourceCardRef, cardFooter = false }: {
  children: ReactNode;
  labelledBy: string;
  onClose: () => void;
  suspended?: boolean;
  changingMember?: boolean;
  cardFooter?: boolean;
  sourceCardRef?: RefObject<HTMLDivElement | null>;
}) {
  const surface = useRef<HTMLElement>(null);
  const returnToPatient = useRef(false);
  const present = useIsPresent();
  const reduced = useReducedMotion();
  // A first-time member picker can mount before the destination is revealed.
  // Later sheets cover that destination in place, including while they dismiss.
  const [hasOpened, setHasOpened] = useState(!suspended);
  if (!suspended && !hasOpened) setHasOpened(true);
  const [returning] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("bookingResume") === "1");
  useLayoutEffect(() => {
    if (hasOpened) bookingScreenReady("slots", surface.current);
  }, [hasOpened]);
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
    if (changingMember) returnToPatient.current = true;
    if (!present || suspended) return;
    const target = returnToPatient.current && surface.current?.querySelector<HTMLElement>("[data-appointment-patient-row] button");
    (target || surface.current?.querySelector<HTMLElement>("[data-appointment-header] h2"))?.focus({ preventScroll: true });
    returnToPatient.current = false;
  }, [present, suspended, changingMember]);

  return createPortal(
    <>
    <motion.div className={styles.backdrop} data-booking-backdrop aria-hidden
      initial={{ opacity: 0 }} animate={{ opacity: hasOpened && !suspended ? 1 : 0 }} exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : duration.moderate, ease: ease.out }}
      onClick={() => { if (present && !suspended) onClose(); }} />
    <motion.section ref={surface} className={styles.sheet} data-booking-focus data-lenis-prevent data-mobile-appointment-sheet data-changing-member={changingMember || undefined} data-card-footer={cardFooter || undefined}
      role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1}
      inert={suspended || !present || undefined} aria-hidden={suspended || undefined}
      initial={reduced || returning ? false : { y: "100%" }}
      animate={{ y: hasOpened ? "0%" : "100%" }}
      exit={{ y: "100%", transition: { duration: reduced ? 0 : duration.moderate, ease: ease.standard } }}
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
