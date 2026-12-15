"use client";

import { AnimatePresence, motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { X } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import styles from "./DoctorControlChip.module.css";

/** Move neighbouring shortcuts as a unit, preserving the label and icon proportions. */
export default function DoctorShortcutButton({ children, animateLayout = true, ...props }: HTMLMotionProps<"button"> & { animateLayout?: boolean }) {
  const reduced = useReducedMotion();
  const layout = animateLayout && !reduced;
  return <motion.button type="button" {...props} layout={layout ? "position" : false}
    transition={{ layout: { duration: duration.base, ease: ease.out } }}>
    <motion.span className={styles.shortcutContent}>{children}</motion.span>
  </motion.button>;
}

export function DoctorShortcutClear({ selected }: { selected: boolean }) {
  const reduced = useReducedMotion();
  return <AnimatePresence initial={false} mode="popLayout">{selected && <motion.span key="clear" className={styles.selectionClear} aria-hidden
    initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    transition={{ duration: reduced ? 0 : duration.fast, ease: ease.standard }}><X size={14} /></motion.span>}</AnimatePresence>;
}
