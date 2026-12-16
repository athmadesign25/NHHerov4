"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import styles from "./MemberSwitchCoachmark.module.css";

function visibleTrigger() {
  return Array.from(document.querySelectorAll<HTMLButtonElement>("[data-member-tip-anchor]"))
    .find(button => button.getClientRects().length > 0);
}

export default function MemberSwitchCoachmark() {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const target = visibleTrigger();
      if (!target || target.getBoundingClientRect().bottom <= 0 || target.getAttribute("aria-expanded") === "true" || document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return;
      setVisible(true);
    }, 650);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!visible || hovered || focused) return;
    const timeout = window.setTimeout(() => setVisible(false), 5000);
    return () => window.clearTimeout(timeout);
  }, [visible, hovered, focused]);

  useLayoutEffect(() => {
    const surface = panel.current;
    if (!visible || !surface) return;
    surface.showPopover();
    const position = () => {
      const target = visibleTrigger();
      if (!target || !target.getClientRects().length) { setVisible(false); return; }
      const bounds = target.getBoundingClientRect();
      const unit = parseFloat(getComputedStyle(surface).getPropertyValue("--sp-1"));
      const width = Math.min(unit * 40, innerWidth - unit * 4);
      const left = Math.max(unit * 2, Math.min(bounds.right - width, innerWidth - width - unit * 2));
      surface.style.setProperty("--hint-width", `${width}px`);
      surface.style.setProperty("--hint-left", `${left}px`);
      surface.style.setProperty("--hint-top", `${bounds.bottom + unit * 1.5}px`);
      surface.style.setProperty("--hint-pointer", `${Math.min(width - unit * 3, Math.max(unit * 3, bounds.left + bounds.width / 2 - left))}px`);
    };
    position();
    const dismiss = () => setVisible(false);
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") dismiss(); };
    const outside = (event: PointerEvent) => { if (event.target instanceof Node && !surface.contains(event.target)) dismiss(); };
    const trigger = visibleTrigger();
    trigger?.addEventListener("click", dismiss);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", dismiss, true);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    return () => {
      surface.hidePopover();
      trigger?.removeEventListener("click", dismiss);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", dismiss, true);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
    };
  }, [visible]);

  if (!visible) return null;
  return createPortal(<motion.div ref={panel} popover="manual" className={styles.coachmark} role="note" aria-label="Member selection tip" data-member-coachmark
    onPointerEnter={event => setHovered(event.pointerType === "mouse")} onPointerLeave={() => setHovered(false)}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
    initial={reduced ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25, ease: [.22, 1, .36, 1] }}>
    <div className={styles.copy} role="status"><strong>Booking for someone else?</strong><span>Open the menu above to choose a member.</span></div>
    <button type="button" className={styles.dismiss} onClick={event => {
      if (event.detail === 0) visibleTrigger()?.focus({ preventScroll: true });
      setVisible(false);
    }}>Got it</button>
  </motion.div>, document.body);
}
