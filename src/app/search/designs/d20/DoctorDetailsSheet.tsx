"use client";

import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { motion, useIsPresent, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import type Lenis from "lenis";
import { X } from "lucide-react";
import focusStyles from "@/features/booking/components/BookingFocus.module.css";
import styles from "./DoctorDetailsSheet.module.css";

// Match the doctor card's mobile layout, including widths between 640 and 767.
const mobileQuery = "(max-width: 767px)";
const subscribeViewport = (changed: () => void) => {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", changed);
  return () => media.removeEventListener("change", changed);
};
const mobileSnapshot = () => window.matchMedia(mobileQuery).matches;
const serverSnapshot = () => false;
export function useDoctorDetailsSheet() {
  return useSyncExternalStore(subscribeViewport, mobileSnapshot, serverSnapshot);
}

/** Native top-layer sheet stays above transformed cards and nested booking panels. */
export default function DoctorDetailsSheet({ id, title, label, triggerRef, onClose, children }: {
  id: string;
  title: string;
  label?: string;
  triggerRef?: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const present = useIsPresent();
  const reduced = useReducedMotion();
  const backdropPress = useRef(false);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const returnTo = triggerRef?.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const root = document.documentElement;
    const alreadyLocked = root.classList.contains(focusStyles.scrollLocked);
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    const wasStopped = lenis?.isStopped ?? false;
    root.classList.add(focusStyles.scrollLocked);
    if (!wasStopped) lenis?.stop();
    element.showModal();
    // Nested sheets own keyboard focus and Escape; do not dismiss the login,
    // navigation or appointment dialog underneath them.
    const containKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Tab") event.stopPropagation();
    };
    element.addEventListener("keydown", containKeys);
    return () => {
      element.removeEventListener("keydown", containKeys);
      element.close();
      if (!alreadyLocked) root.classList.remove(focusStyles.scrollLocked);
      if (!wasStopped) lenis?.start();
      if (returnTo?.isConnected) returnTo.focus({ preventScroll: true });
    };
  }, [triggerRef]);

  return <motion.dialog inert={!present || undefined} initial={reduced ? false : { y: "100%" }}
    animate={{ y: "0%" }} exit={{ y: "100%", transition: { duration: reduced ? 0 : duration.moderate, ease: ease.standard } }}
    transition={{ duration: reduced ? 0 : duration.emphasis, ease: ease.out }} ref={dialog} id={id} className={styles.sheet}
    aria-labelledby={`${id}-heading`} aria-describedby={label ? `${id}-description` : undefined}
    data-lenis-prevent
    onCancel={event => {
      if (event.target !== event.currentTarget) return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    }}
    onPointerDown={event => { backdropPress.current = event.target === event.currentTarget; }}
    onClick={event => { if (backdropPress.current && event.target === event.currentTarget) onClose(); }}>
    <header className={styles.header} data-booking-header="sheet">
      <h2 id={`${id}-heading`}>{title}</h2>
      <button type="button" className={styles.close} aria-label={`Close ${title.toLowerCase()}`} onClick={onClose}><X size={20} aria-hidden /></button>
    </header>
    {label && <span id={`${id}-description`} className={styles.srOnly}>{label}</span>}
    <div className={styles.body}>{children}</div>
  </motion.dialog>;
}
