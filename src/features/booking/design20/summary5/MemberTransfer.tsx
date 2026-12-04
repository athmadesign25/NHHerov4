"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import { animate, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import type { SavedPatient } from "../../design14/patients";
import BookingAvatar from "../../shared/BookingAvatar";
import { design17PatientAvatar } from "../../design17/patients";
import { memberDescription } from "./presentation";
import styles from "./MemberTransfer.module.css";
import panelStyles from "../../components/AppointmentBookingPanel.module.css";

export interface MemberTransferOrigin {
  identity: DOMRect;
  surface: DOMRect;
}

/** A viewport overlay keeps the handoff continuous across the native dialog's top layer. */
export default function MemberTransfer({ origin, member, destination, onComplete, slotHandoff = false }: {
  slotHandoff?: boolean;
  origin: MemberTransferOrigin;
  member: SavedPatient;
  destination: RefObject<HTMLDivElement | null>;
  onComplete: () => void;
}) {
  const overlay = useRef<HTMLDivElement>(null);
  const traveler = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const identity = traveler.current;
    const shell = surface.current;
    const backdrop = scrim.current;
    const target = destination.current;
    if (!identity || !shell || !backdrop || !target || reduced) { onComplete(); return; }
    const layer = overlay.current;
    if (slotHandoff) layer?.showPopover();
    if (slotHandoff) target.setAttribute("data-member-handoff", "true");
    const to = target.getBoundingClientRect();
    // Geometry comes from the live elements, so zoom, wrapping and responsive layouts agree.
    Object.assign(identity.style, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px` });
    Object.assign(shell.style, { left: `${origin.surface.left}px`, top: `${origin.surface.top}px`, width: `${origin.surface.width}px`, height: `${origin.surface.height}px` });
    const transition = { duration: duration.slower, ease: ease.out };
    const fade = animate(backdrop, { opacity: [1, 0] }, transition);
    const collapse = animate(shell, {
      transform: ["translate(0px, 0px) scale(1, 1)", `translate(${to.left - origin.surface.left}px, ${to.top - origin.surface.top}px) scale(${to.width / origin.surface.width}, ${to.height / origin.surface.height})`],
      opacity: [1, 0],
    }, transition);
    // Follow the live header while the booking sheet settles after the modal closes.
    // One continuous progress curve avoids a stale endpoint and a final snap.
    const move = animate(0, 1, { ...transition,
      onUpdate: progress => {
        const live = slotHandoff ? target.getBoundingClientRect() : to;
        identity.style.transform = `translate(${origin.identity.left + (live.left - origin.identity.left) * progress - to.left}px, ${origin.identity.top + (live.top - origin.identity.top) * progress - to.top}px)`;
        identity.style.opacity = "1";
      },
      onComplete,
    });
    // End safely if viewport geometry changes during the brief transfer.
    window.addEventListener("resize", onComplete, { once: true });
    window.addEventListener("scroll", onComplete, { once: true });
    return () => { if (slotHandoff) { target.removeAttribute("data-member-handoff"); if (layer?.matches(":popover-open")) layer.hidePopover(); } fade.stop(); collapse.stop(); move.stop(); window.removeEventListener("resize", onComplete); window.removeEventListener("scroll", onComplete); };
  }, [origin, destination, reduced, onComplete, slotHandoff]);

  return createPortal(<div ref={overlay} popover={slotHandoff ? "manual" : undefined} className={styles.overlay} aria-hidden>
    <div ref={scrim} className={styles.scrim} />
    <div ref={surface} className={styles.surface} />
    <div ref={traveler} className={`${styles.identity} ${slotHandoff ? panelStyles.doctorHeader : ""}`}>
      <BookingAvatar src={design17PatientAvatar(member)} name={member.patient.name} colorfulInitials />
      {slotHandoff ? <div className={panelStyles.identityText}>
        <div className={panelStyles.patientNameRow}><h3>{member.patient.name}</h3><button type="button" tabIndex={-1}>Change</button></div>
        <p>{memberDescription(member.patient)}</p>
      </div> : <div><strong>{member.patient.name}</strong><span>{memberDescription(member.patient)}</span></div>}
    </div>
  </div>, document.body);
}
