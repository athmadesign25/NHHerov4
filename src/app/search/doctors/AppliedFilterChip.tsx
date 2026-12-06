"use client";

import { forwardRef } from "react";
import { motion, useIsPresent } from "framer-motion";
import { X } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
import chipStyles from "./DoctorControlChip.module.css";
import styles from "./AppliedFilterChip.module.css";

interface Props {
  label: string;
  accessibleLabel?: string;
  hospitalLocation?: string;
  tone?: "selected" | "neutral";
  reducedMotion: boolean;
  onRemove: (button: HTMLButtonElement) => void;
}

// Forward the DOM ref so AnimatePresence can position an exiting chip.
const AppliedFilterChip = forwardRef<HTMLButtonElement, Props>(function AppliedFilterChip({ label, accessibleLabel, hospitalLocation, tone = "selected", reducedMotion, onRemove }, ref) {
  const present = useIsPresent();
  return <motion.button ref={ref} type="button" className={`${chipStyles.chip} ${styles.chip} ${tone === "neutral" ? styles.neutral : ""}`} data-applied-filter={tone === "neutral" || undefined} data-selected={tone === "selected" || undefined} disabled={!present} aria-hidden={!present}
    aria-label={accessibleLabel ?? `Remove filter: ${label}`} title={label} onClick={(event) => onRemove(event.currentTarget)}
    layout={reducedMotion ? false : "position"}
    initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }}
    exit={{ opacity: 0, transition: { duration: reducedMotion ? 0 : duration.fast } }}
    transition={{ duration: reducedMotion ? 0 : duration.base, ease: ease.out }}>
    <span>{hospitalLocation ? <ClinicLocationName location={hospitalLocation} truncate /> : label}</span><X size={16} aria-hidden />
  </motion.button>;
});

export default AppliedFilterChip;
