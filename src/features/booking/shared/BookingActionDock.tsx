"use client";

import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useMobileSummarySheet } from "../components/useMobileBookingSheet";
import styles from "./BookingActionDock.module.css";

/** Summary and outcome actions share the same mobile dock and reserved scroll space. */
export default function BookingActionDock({ children, label, obscured = false, dockRef, spaceRef }: {
  children: ReactNode;
  label: string;
  obscured?: boolean;
  dockRef?: RefObject<HTMLDivElement | null>;
  spaceRef?: RefObject<HTMLDivElement | null>;
}) {
  const mobile = useMobileSummarySheet();
  const localRef = useRef<HTMLDivElement>(null);
  const footer = dockRef ?? localRef;
  const reserve = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const space = spaceRef?.current ?? reserve.current;
    if (!mobile || !space || !footer.current) return;
    const dock = footer.current;
    const measure = () => space.style.setProperty("--booking-action-height", `${dock.offsetHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(dock);
    return () => { observer.disconnect(); space.style.removeProperty("--booking-action-height"); };
  }, [mobile, footer, spaceRef]);

  const actions = <div ref={footer} className={styles.footer} role="region" aria-label={label}
    data-booking-actions data-docked={mobile || undefined} data-obscured={obscured || undefined} inert={obscured} aria-hidden={obscured || undefined}>
    <div className={styles.content}>{children}</div>
  </div>;

  return <div ref={reserve} className={styles.reserve} data-docked={mobile && !spaceRef || undefined}>
    {mobile ? createPortal(actions, document.body) : actions}
  </div>;
}
