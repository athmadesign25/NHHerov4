"use client";

import { useId, type RefObject } from "react";
import { CircleAlert } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import styles from "./ExpiredSlotNotice.module.css";

export default function ExpiredSlotNotice({ onSelectSlot, buttonRef }: { onSelectSlot: () => void; buttonRef?: RefObject<HTMLButtonElement | null> }) {
  const id = useId();
  const reduced = useReducedMotion();

  return <motion.section
    className={styles.notice}
    role="alert"
    aria-labelledby={`${id}-heading`}
    initial={reduced ? false : { opacity: 0, y: -4 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: reduced ? 0 : duration.emphasis, ease: ease.out }}
  >
    <span className={styles.icon} aria-hidden><CircleAlert size={18} /></span>
    <div className={styles.copy}>
      <h3 id={`${id}-heading`}>This time slot is no longer available</h3>
      <p>Choose another time to continue booking.</p>
      <button ref={buttonRef} type="button" className={styles.action} onClick={onSelectSlot}>Select slot</button>
    </div>
  </motion.section>;
}
