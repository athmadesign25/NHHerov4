"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import styles from "./MemberSwitchCoachmark.module.css";

interface Props {
  getAnchor: () => Element | null | undefined;
  label: string;
  title: string;
  description?: string;
  inSlotPicker?: boolean;
}

export default function BookingCoachmark({ getAnchor, label, title, description, inSlotPicker = false }: Props) {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const target = getAnchor();
    if (inSlotPicker && !target) return;
    let timeout: number;
    const schedule = () => {
      timeout = window.setTimeout(() => {
        const target = getAnchor();
        if (!target) return;
        const rect = target.getBoundingClientRect();
        if (!rect.width || rect.bottom <= 0 || target.closest('[inert], [aria-expanded="true"]')) return;
        if (!inSlotPicker && document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return;
        if (inSlotPicker && !target.closest("button")?.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2))) return;
        observer?.disconnect();
        setVisible(true);
      }, 650);
    };
    // A slot field may start below the fold in a short appointment sheet.
    const observer = inSlotPicker ? new IntersectionObserver(([entry]) => {
      window.clearTimeout(timeout);
      if (entry.isIntersecting) schedule();
    }) : null;
    if (observer && target) observer.observe(target);
    else schedule();
    return () => { observer?.disconnect(); window.clearTimeout(timeout); };
  }, [getAnchor, inSlotPicker]);

  useEffect(() => {
    if (!visible || hovered || focused) return;
    const timeout = window.setTimeout(() => setVisible(false), 5000);
    return () => window.clearTimeout(timeout);
  }, [visible, hovered, focused]);

  useLayoutEffect(() => {
    const surface = panel.current;
    if (!visible || !surface) return;
    surface.showPopover();
    let frame = 0;
    const position = () => {
      cancelAnimationFrame(frame);
      const target = getAnchor();
      if (!target || !target.getClientRects().length || target.closest("[inert]")) { setVisible(false); return; }
      const bounds = target.getBoundingClientRect();
      const tokens = getComputedStyle(surface);
      const gutter = parseFloat(tokens.getPropertyValue("--space-16"));
      const gap = parseFloat(tokens.getPropertyValue("--space-12"));
      const fields = inSlotPicker ? target.closest("[data-appointment-selector]")?.getBoundingClientRect() : null;
      const minX = Math.max(gutter, fields?.left ?? 0);
      const maxX = Math.min(innerWidth - gutter, fields?.right ?? innerWidth);
      if (fields) surface.style.maxWidth = `${Math.max(0, maxX - minX)}px`;
      const width = surface.offsetWidth;
      const center = bounds.left + bounds.width / 2;
      const left = Math.max(minX, Math.min(inSlotPicker ? center - width / 2 : bounds.right - width, maxX - width));
      surface.style.setProperty("--hint-left", `${left}px`);
      const above = inSlotPicker && bounds.bottom + gap + surface.offsetHeight > innerHeight - gutter;
      surface.toggleAttribute("data-opens-above", above);
      surface.style.setProperty("--hint-top", `${above ? bounds.top - gap - surface.offsetHeight : bounds.bottom + gap}px`);
      surface.style.setProperty("--hint-pointer", `${Math.min(width - gutter, Math.max(gutter, center - left))}px`);
      if (inSlotPicker) frame = requestAnimationFrame(position);
    };
    position();
    const dismiss = () => setVisible(false);
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") dismiss(); };
    const outside = (event: PointerEvent) => { if (event.target instanceof Node && !surface.contains(event.target)) dismiss(); };
    const trigger = getAnchor()?.closest("button");
    trigger?.addEventListener("click", dismiss);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", dismiss, true);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    return () => {
      cancelAnimationFrame(frame);
      surface.hidePopover();
      trigger?.removeEventListener("click", dismiss);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", dismiss, true);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
    };
  }, [visible, getAnchor, inSlotPicker]);

  if (!visible) return null;
  const tip = <motion.div ref={panel} popover="manual" className={styles.coachmark} role="note" aria-label={label} data-member-coachmark={inSlotPicker ? undefined : true} data-hospital-coachmark={inSlotPicker || undefined}
    onPointerEnter={event => setHovered(event.pointerType === "mouse")} onPointerLeave={() => setHovered(false)}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
    initial={reduced ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25, ease: [.22, 1, .36, 1] }}>
    <div className={styles.copy} role="status"><strong>{title}</strong>{description && <span>{description}</span>}</div>
    <button type="button" className={styles.dismiss} onClick={event => {
      if (event.detail === 0) getAnchor()?.closest("button")?.focus({ preventScroll: true });
      setVisible(false);
    }}>Got it</button>
  </motion.div>;
  return inSlotPicker ? tip : createPortal(tip, document.body);
}
