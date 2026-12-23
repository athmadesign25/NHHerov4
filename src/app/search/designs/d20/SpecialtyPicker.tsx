"use client";

import { useEffect, useId, useRef } from "react";
import { AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { BookingPickerOption } from "./HospitalLocationOption";
import useSelectionDismiss from "@/components/ui/useSelectionDismiss";
import HospitalLocationMenu from "./HospitalLocationMenu";
import useBookingPicker from "./useBookingPicker";
import styles from "./HospitalPicker.module.css";

export default function SpecialtyPicker({ options, value, autoOpen, onChange, onSelectionClosed }: {
  options: readonly string[];
  onSelectionClosed: () => void;
  autoOpen: boolean;
  value?: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const committed = useRef(false);
  const handoff = useRef(0);
  useEffect(() => () => cancelAnimationFrame(handoff.current), []);
  const anchor = useRef<HTMLDivElement>(null);
  const { trigger, open, close, toggle } = useBookingPicker(autoOpen);
  const afterSelection = useSelectionDismiss(open);
  if (options.length === 1 && value) return <p className={styles.hospital}>{value}</p>;
  return <div ref={anchor} className={styles.picker}>
    <button type="button" ref={trigger} className={`${styles.hospital} ${styles.trigger}`} data-appointment-hospital-control
      aria-label={value ? `Change speciality, ${value}` : "Choose speciality"} aria-controls={open ? id : undefined}
      aria-expanded={open} onClick={toggle}>
      <span>{value ?? "Choose speciality"}<ChevronDown size={14} className={styles.chevron} aria-hidden /></span>
    </button>
    <AnimatePresence onExitComplete={() => {
      if (committed.current) handoff.current = requestAnimationFrame(onSelectionClosed);
      committed.current = false;
    }}>{open && <HospitalLocationMenu id={id} field="speciality" label="Choose speciality"
      anchorRef={anchor} triggerRef={trigger} onClose={close}>
      {options.map(name => <BookingPickerOption key={name} kind="speciality" name={name} selected={name === value}
        onSelect={() => {
          committed.current = true;
          onChange(name);
          afterSelection(name !== value, () => { close(); trigger.current?.focus({ preventScroll: true }); });
        }} />)}
    </HospitalLocationMenu>}</AnimatePresence>
  </div>;
}
