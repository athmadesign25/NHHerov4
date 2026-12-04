"use client";

import { AnimatePresence, motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { X } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import styles from "./DoctorControlChip.module.css";

/** Project width changes onto the capsule while keeping its content unscaled. */
export default function DoctorShortcutButton({ children, animateLayout = true, ...props }: HTMLMotionProps<"button"> & { animateLayout?: boolean }) {
  const reduced = useReducedMotion();
  const layout = animateLayout && !reduced;
  return <motion.button type="button" {...props} layout={layout}
    transition={{ layout: { duration: duration.emphasis, ease: ease.standard } }}>
    <motion.span className={styles.shortcutContent} layout={layout ? "position" : false}
      transition={{ layout: { duration: duration.emphasis, ease: ease.standard } }}>{children}</motion.span>
  </motion.button>;
}

export function DoctorShortcutClear({ selected }: { selected: boolean }) {
  const reduced = useReducedMotion();
  return <AnimatePresence initial={false} mode="popLayout">{selected && <motion.span key="clear" className={styles.selectionClear} aria-hidden
    initial={reduced ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: reduced ? 1 : 0.8 }}
    transition={{ duration: reduced ? 0 : duration.fast, ease: ease.standard }}><X size={14} /></motion.span>}</AnimatePresence>;
}
