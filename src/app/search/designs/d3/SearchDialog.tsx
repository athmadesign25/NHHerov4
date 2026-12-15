"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, useIsPresent, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import styles from "./SearchDialog.module.css";
import ui from "@/components/ui/search-location/SearchTheme.module.css";

interface Props { title: string; children: ReactNode; footer?: ReactNode; headerAction?: ReactNode; headerContent?: ReactNode; onClose: () => void; mobileOnly?: boolean; doctorPreview?: boolean; className?: string }

export default function SearchDialog({ title, children, footer, headerAction, headerContent, onClose, mobileOnly = false, doctorPreview = false, className = "" }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef(onClose);
  const titleId = useId();
  const reducedMotion = useReducedMotion();
  const present = useIsPresent();
  const animate = !reducedMotion;
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previous = document.documentElement.style.overflow;
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    dialog?.showModal();
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();
    const desktop = window.matchMedia(doctorPreview ? "(min-width: 1200px)" : "(min-width: 1024px)");
    const resize = () => { if (mobileOnly && desktop.matches) closeRef.current(); };
    desktop.addEventListener("change", resize);
    return () => {
      dialog?.close();
      document.documentElement.style.overflow = previous;
      lenis?.start();
      desktop.removeEventListener("change", resize);
      trigger?.focus({ preventScroll: true });
    };
  }, [mobileOnly, doctorPreview]);
  return createPortal(<motion.dialog layoutRoot ref={ref} className={`${styles.dialog} ${doctorPreview ? `${ui.theme} ${styles.bookingModal}` : ""} ${className}`} aria-labelledby={titleId} data-lenis-prevent data-d3-ui data-doctor-preview={doctorPreview || undefined}
    inert={!present} data-listing-filter-sheet={mobileOnly && doctorPreview || undefined} data-closing={!present || undefined} initial={animate ? { opacity: 0, y: 16 } : false} animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: animate ? 8 : 0, transition: { duration: animate ? duration.fast : 0 } }}
    transition={{ duration: animate ? duration.moderate : 0, ease: ease.out }}
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => {
      if (event.target !== event.currentTarget) return;
      const box = event.currentTarget.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) onClose();
    }}>
    <header className={styles.header} data-booking-header={doctorPreview ? (mobileOnly ? "sheet" : "modal") : undefined}><h2 id={titleId}>{title}</h2>{headerAction && <div className={styles.headerAction}>{headerAction}</div>}<button type="button" className={doctorPreview ? styles.bookingClose : styles.dialogClose} onClick={onClose} aria-label="Close dialog"><X size={20} aria-hidden /></button>{headerContent && <div className={styles.headerContent}>{headerContent}</div>}</header>
    <motion.div layoutScroll className={styles.content} data-filter-scroll-viewport={mobileOnly || undefined}>{children}</motion.div>
    {footer && <footer className={styles.footer}>{footer}</footer>}
  </motion.dialog>, document.body);
}
