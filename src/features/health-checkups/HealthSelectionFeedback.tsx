"use client";

import DrawnCheck from "@/features/booking/shared/DrawnCheck";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Info, X } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import styles from "./HealthSelectionFeedback.module.css";

export interface SelectionNotice {
  id: number;
  text: string;
  quiet?: boolean;
  tone: "success" | "info";
}

export default function HealthSelectionFeedback({ notice, onDismiss }: { notice: SelectionNotice | null; onDismiss: () => void }) {
  const reduceMotion = useReducedMotion();
  const dismiss = useRef(onDismiss);
  const [paused, setPaused] = useState(false);
  const [dockHeight, setDockHeight] = useState<number>();
  useEffect(() => { dismiss.current = onDismiss; }, [onDismiss]);
  useEffect(() => {
    if (!notice || paused) return;
    const timer = window.setTimeout(() => dismiss.current(), notice.tone === "success" ? 3500 : 6500);
    return () => window.clearTimeout(timer);
  }, [notice, paused]);
  useEffect(() => {
    if (!notice || notice.quiet) return;
    const dock = document.querySelector<HTMLElement>("[data-health-selection-dock]");
    const measure = () => setDockHeight(dock ? Math.max(0, window.innerHeight - dock.getBoundingClientRect().top) : 0);
    measure();
    const observer = new ResizeObserver(measure);
    if (dock) observer.observe(dock);
    window.addEventListener("resize", measure);
    return () => { observer.disconnect(); window.removeEventListener("resize", measure); };
  }, [notice]);

  if (notice?.quiet) return <p className={styles.srOnly} role="status" aria-atomic="true">{notice.text}</p>;
  return <div className={styles.position} style={dockHeight === undefined ? undefined : { "--health-dock-clearance": `${dockHeight}px` } as CSSProperties}>
    <AnimatePresence>
      {notice && <motion.div key={notice.id} className={styles.notice} data-tone={notice.tone}
        initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
        transition={{ duration: reduceMotion ? 0 : duration.emphasis, ease: ease.out }}
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)} onBlurCapture={() => setPaused(false)}>
        <span className={styles.mark}>{notice.tone === "success" ? <DrawnCheck size={20} /> : <Info aria-hidden />}</span>
        <p role="status" aria-live="polite" aria-atomic="true">{notice.text}</p>
        <button type="button" aria-label="Dismiss message" onClick={() => { setPaused(false); onDismiss(); }}><X aria-hidden /></button>
      </motion.div>}
    </AnimatePresence>
  </div>;
}
