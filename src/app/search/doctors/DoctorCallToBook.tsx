"use client";

import { useEffect, useRef, useState } from "react";

import BookingSupportContact from "@/features/booking/shared/BookingSupportContact";
import { useEdgeSnapDrag } from "@/features/booking/shared/useEdgeSnapDrag";
import styles from "./DoctorCallToBook.module.css";
import CallIcon from "@/components/ui/icons/CallIcon";

/** Reading time for the label after landing on (or refreshing) the listing. */
const INTRO_MS = 3000;

export default function DoctorCallToBook({ placement, hidden = false }: { placement: "mobile" | "filters"; hidden?: boolean }) {
  const [introduced, setIntroduced] = useState(false);
  const dock = useRef<HTMLSpanElement>(null);
  const mobile = placement === "mobile";
  const fab = useEdgeSnapDrag(dock, { storageKey: "nh-call-tab-mobile", defaultSide: "left", active: mobile, onDragStart: () => setIntroduced(true) });
  const expanded = mobile && !introduced && !fab.dragging;

  // The label shows once per visit to the listing — on landing or refresh —
  // then hides for good. Scrolling or dragging hides it early, so cards and
  // their Book appointment CTAs are never covered while the user browses.
  useEffect(() => {
    if (!mobile || introduced) return;
    const hide = () => setIntroduced(true);
    const timer = window.setTimeout(hide, INTRO_MS);
    window.addEventListener("scroll", hide, { passive: true, once: true });
    return () => { window.clearTimeout(timer); window.removeEventListener("scroll", hide); };
  }, [mobile, introduced]);

  if (!mobile) return hidden ? null : <BookingSupportContact combined />;

  // Mobile web: an edge tab, docked left by default. Drag it up or down, or
  // across to dock on the right; it stays clear of sticky header content and
  // any docked bottom CTA, and reads as a utility rather than a second CTA.
  return (
    <span ref={dock} className={styles.dock} hidden={hidden} data-expanded={expanded} {...fab.attributes}>
      <a
        className={`${styles.call} ${styles[placement]}`}
        data-expanded={expanded}
        href="tel:08067506836"
        aria-label="Call hospital support to book an appointment, 080 6750 6836"
        title="Call hospital support to book"
        data-doctor-call={placement}
        data-lenis-prevent
        {...fab.handlers}
      >
        <span className={styles.icon} data-fab-grip><CallIcon key={fab.landings} aria-hidden="true" /></span>
        <span className={styles.label} aria-hidden="true">
          <span className={styles.hint}>Call us to book</span>
          <span className={styles.number}>080 6750 6836</span>
        </span>
      </a>
    </span>
  );
}
