"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import styles from "./MemberSuccessToast.module.css";

export default function MemberSuccessToast({ message, onDismiss, dockRef, docked }: { message: string; onDismiss: () => void; dockRef: RefObject<HTMLDivElement | null>; docked: boolean }) {
  const reduced = useReducedMotion();
  const position = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = position.current;
    if (!element) return;
    let observedDock: HTMLDivElement | null = null;
    const measure = () => {
      const dock = docked ? dockRef.current : null;
      if (docked && !dock) return;
      if (dock !== observedDock) {
        if (observedDock) observer.unobserve(observedDock);
        observedDock = dock;
        if (dock) observer.observe(dock);
      }
      element.style.setProperty("--member-toast-clearance", `${dock ? Math.max(0, window.innerHeight - dock.getBoundingClientRect().top) : 0}px`);
    };
    const observer = new ResizeObserver(measure);
    measure();
    // The payment dock is a sibling portal; its ref can attach after this layout effect.
    const frame = window.requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    return () => { window.cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("resize", measure); };
  }, [docked, dockRef, message]);
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, 3000);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss]);
  if (typeof document === "undefined") return null;
  const feedback = <div ref={position} className={styles.position}>
    <AnimatePresence>{message && <motion.div key={message} className={styles.toast} data-tone="success" initial={{ opacity: 0, y: reduced ? 0 : 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : 8 }} transition={{ duration: reduced ? 0 : duration.emphasis, ease: ease.out }}>
      <span className={styles.tick}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <motion.path d="M5 12.5 9.5 17 19 7" initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0 : duration.emphasis, delay: reduced ? 0 : duration.fast, ease: ease.standard }} />
      </svg></span>
      <p role="status" aria-live="polite" aria-atomic="true">{message}</p>
    </motion.div>}</AnimatePresence>
  </div>;
  return createPortal(feedback, document.body);
}
