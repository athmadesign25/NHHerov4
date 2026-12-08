"use client";

import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import { createPortal } from "react-dom";
import { useMobileSummarySheet } from "../components/useMobileBookingSheet";
import surface from "./BookingDockSurface.module.css";
import styles from "./BookingActionDock.module.css";

export default function BookingActionDock({ children, label, context, value, dockedMessage, obscured = false, dockRef, onDockChange }: {
  children: ReactNode | ((placement: "inline" | "docked") => ReactNode);
  label: string;
  context: string;
  value?: string;
  dockedMessage?: ReactNode;
  obscured?: boolean;
  dockRef?: RefObject<HTMLDivElement | null>;
  onDockChange?: (docked: boolean) => void;
}) {
  const mobile = useMobileSummarySheet();
  const [belowFold, setBelowFold] = useState(false);
  const reduced = useReducedMotion();
  const [exiting, setExiting] = useState(false);
  const visible = mobile || belowFold;
  const docked = visible || exiting;
  const floating = !mobile && docked;
  const localRef = useRef<HTMLDivElement>(null);
  const footer = dockRef ?? localRef;
  const inline = useRef<HTMLDivElement>(null);
  const reserve = useRef<HTMLDivElement>(null);
  const edge = useRef<HTMLSpanElement>(null);
  const restoreFocus = useRef(-1);

  useLayoutEffect(() => {
    const end = edge.current;
    if (!end || mobile) return;
    const check = () => {
      const next = end.getBoundingClientRect().bottom > document.documentElement.clientHeight;
      if (next === belowFold) return;
      const from = belowFold ? footer.current : inline.current;
      restoreFocus.current = Array.from(from?.querySelectorAll("a,button") ?? []).indexOf(document.activeElement as Element);
      setExiting(!next && !reduced);
      setBelowFold(next);
    };
    check();
    // Observe the end of the inline row, even after the row has scrolled above the viewport.
    const observer = new IntersectionObserver(check, { rootMargin: "100000px 0px 0px 0px", threshold: 1 });
    observer.observe(end);
    window.addEventListener("resize", check);
    return () => { observer.disconnect(); window.removeEventListener("resize", check); };
  }, [mobile, belowFold, reduced, footer]);

  useLayoutEffect(() => {
    const row = footer.current;
    const space = reserve.current;
    const frame = space?.closest<HTMLElement>("[data-booking-dock-frame]");
    if (!floating || !row || !space || !frame) return;
    const align = () => {
      // Use layout widths so the card's own scale entrance cannot shrink the dock.
      const bounds = frame.getBoundingClientRect();
      row.style.setProperty("--dock-left", `${bounds.left + (bounds.width - frame.offsetWidth) / 2}px`);
      row.style.setProperty("--dock-width", `${frame.offsetWidth}px`);
      row.style.setProperty("--dock-actions-width", `${space.clientWidth}px`);
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(frame);
    observer.observe(space);
    window.addEventListener("resize", align);
    return () => { observer.disconnect(); window.removeEventListener("resize", align); };
  }, [floating, footer]);

  useLayoutEffect(() => {
    if (restoreFocus.current >= 0 && !obscured) {
      const destination = visible ? footer.current : inline.current;
      destination?.querySelectorAll<HTMLElement>("a,button")[restoreFocus.current]?.focus({ preventScroll: true });
    }
    restoreFocus.current = -1;
  }, [visible, obscured, footer]);

  useLayoutEffect(() => {
    onDockChange?.(docked && !obscured);
    const row = footer.current;
    if (!docked || !row) return;
    const root = document.documentElement;
    const measure = () => {
      root.style.setProperty("--booking-action-clearance", `${row.offsetHeight + (parseFloat(getComputedStyle(row).bottom) || 0)}px`);
    };
    measure();
    const size = new ResizeObserver(measure);
    size.observe(row);
    return () => { size.disconnect(); root.style.removeProperty("--booking-action-clearance"); };
  }, [docked, mobile, obscured, footer, onDockChange]);

  const interactive = !obscured && visible;
  const content = (placement: "inline" | "docked") => typeof children === "function" ? children(placement) : children;
  const hiddenPose = { y: "140%", scale: 0.96, opacity: 0 };
  const actions = <motion.div ref={footer} className={`${styles.footer} ${floating ? surface.bar : ""}`}
    initial={floating && !reduced ? hiddenPose : false}
    animate={visible ? "shown" : "hidden"}
    variants={{ shown: { y: "0%", scale: 1, opacity: 1 }, hidden: hiddenPose }}
    transition={{ duration: reduced || !floating ? 0 : visible ? duration.slow : duration.moderate, ease: visible ? ease.out : ease.standard }}
    onAnimationComplete={pose => { if (pose === "hidden" && !visible) setExiting(false); }} role="region" aria-label={label}
    data-enhanced={floating || undefined} data-booking-actions data-docked
    data-obscured={obscured || undefined} inert={!interactive} aria-hidden={!interactive || undefined}>
    {dockedMessage ?? (floating && <div className={surface.amount}><span>{context}</span>{value && <strong>{value}</strong>}</div>)}
    <div className={styles.content}>{content("docked")}</div>
  </motion.div>;

  return <div ref={reserve} className={styles.reserve} data-docked={docked || undefined}>
    {!mobile && <div ref={inline} className={`${styles.footer} ${styles.inline}`} role="region" aria-label={label}
      data-booking-actions={!docked || undefined} data-floating={belowFold || undefined}
      inert={belowFold || obscured} aria-hidden={belowFold || obscured || undefined}>
      <div className={styles.content}>{content("inline")}</div>
    </div>}
    {docked && createPortal(actions, document.body)}
    <span ref={edge} className={styles.edge} aria-hidden />
  </div>;
}
