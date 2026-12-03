"use client";

import { AnimatePresence, LayoutGroup, motion, useInView, useIsPresent, useReducedMotion } from "framer-motion";
import { forwardRef, useCallback, useId, useRef, type ReactNode } from "react";
import { duration, ease } from "@/lib/motion";
import styles from "./DoctorResultsGrid.module.css";

interface Props {
  className: string;
  cards: { id: string; content: ReactNode }[];
  fallback: ReactNode;
  loading: boolean;
  error: boolean;
  bookingOpen: boolean;
}

/** Preserve doctor identity while filters remove, insert or reorder results. */
export default function DoctorResultsGrid({ className, cards, fallback, loading, error, bookingOpen }: Props) {
  const id = useId();
  const reduced = useReducedMotion();
  return <LayoutGroup id={id}>
    <div className={`${className} ${styles.grid}`} data-doctor-results-grid aria-busy={loading}>
      <AnimatePresence initial={false} mode="popLayout">
        {loading || error || !cards.length
          ? <ResultItem key={loading ? "loading" : error ? "error" : "empty"} fullWidth reduced={Boolean(reduced)} stationary={bookingOpen}>
            <div className={loading ? `${className} ${styles.placeholders}` : undefined} aria-busy={loading}>{fallback}</div>
          </ResultItem>
          : cards.map(card => <ResultItem key={card.id} reduced={Boolean(reduced)} stationary={bookingOpen}>{card.content}</ResultItem>)}
      </AnimatePresence>
    </div>
  </LayoutGroup>;
}

// popLayout needs the DOM ref; exiting cards must immediately leave the tab
// order, even though their short visual fade is still finishing.
const ResultItem = forwardRef<HTMLDivElement, { children: ReactNode; reduced: boolean; stationary: boolean; fullWidth?: boolean }>(
  function ResultItem({ children, reduced, stationary, fullWidth }, ref) {
    const present = useIsPresent();
    const element = useRef<HTMLDivElement>(null);
    const visible = useInView(element);
    const setRef = useCallback((node: HTMLDivElement | null) => {
      element.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }, [ref]);
    return <motion.div ref={setRef} className={`${styles.item} ${fullWidth ? styles.fullWidth : ""}`}
      // Offscreen results should not fly through several rows to reach the top.
      layout={reduced || stationary || !visible ? false : "position"}
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: reduced ? 0 : duration.fast } }}
      transition={{ duration: reduced ? 0 : duration.base, ease: ease.out, layout: { duration: reduced ? 0 : duration.emphasis, ease: ease.out } }}
      inert={!present} aria-hidden={!present || undefined}>
      {children}
    </motion.div>;
  },
);
