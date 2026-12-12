"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode, Ref } from "react";
import { duration, ease } from "@/lib/motion";
import type { AppointmentSelection } from "../design7/model";
import { formatBookingDate } from "../format";
import ExecutiveSlotTag from "./ExecutiveSlotTag";
import styles from "./SlotBookingFooter.module.css";

interface Props {
  selection: AppointmentSelection;
  price: string;
  label: string;
  disabled: boolean;
  onContinue: () => void;
  showOnwards?: boolean;
  sheet?: boolean;
  hidden?: boolean;
  className: string;
  doctorContext?: ReactNode;
  footerRef?: Ref<HTMLElement>;
  buttonRef?: Ref<HTMLButtonElement>;
  layoutId?: string;
  cardId?: string;
}

const transition = { layout: { duration: duration.emphasis, ease: ease.out } };

export default function SlotBookingFooter({ selection, price, label, disabled, onContinue,
  showOnwards = true, sheet, hidden, className, doctorContext, footerRef, buttonRef, layoutId, cardId }: Props) {
  const reduced = useReducedMotion();
  const projectCard = Boolean(cardId && !reduced);
  return <motion.footer ref={footerRef} hidden={hidden} data-appointment-summary
    className={`${className} ${styles.footer}`} layoutId={reduced ? undefined : layoutId} transition={transition}>
    {doctorContext}
    <div className={styles.row} data-slot-booking-action data-sheet={sheet || undefined}>
      <div className={styles.details}>
        <motion.div className={styles.price} layout={projectCard ? "position" : false}
          layoutId={projectCard ? `d20-fee-${cardId}` : undefined} transition={transition}>
          <strong>{price}</strong>{showOnwards && !selection.time && <span>onwards</span>}
        </motion.div>
        <div className={styles.tier}><ExecutiveSlotTag selection={selection} /></div>
        <div className={styles.slotLine} aria-live="polite" aria-atomic="true">
          <strong>{selection.time ? <>{formatBookingDate(selection.date, "compact")} · <span>{selection.time}</span></> : "Choose an available time"}</strong>
        </div>
      </div>
      <motion.div layout={projectCard ? "position" : false}
        layoutId={projectCard ? `d20-action-${cardId}` : undefined} transition={transition}>
        <button type="button" ref={buttonRef} disabled={disabled} className={styles.primary} onClick={onContinue}>{label}</button>
      </motion.div>
    </div>
  </motion.footer>;
}
