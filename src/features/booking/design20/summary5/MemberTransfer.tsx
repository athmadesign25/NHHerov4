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

export interface MemberTransferOrigin {
  identity: DOMRect;
  surface: DOMRect;
}

/** A viewport overlay keeps the handoff continuous across the native dialog's top layer. */
export default function MemberTransfer({ origin, member, destination, onComplete }: {
  origin: MemberTransferOrigin;
  member: SavedPatient;
  destination: RefObject<HTMLDivElement | null>;
  onComplete: () => void;
}) {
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
    const to = target.getBoundingClientRect();
    const from = origin.identity;
    // Geometry comes from the live elements, so zoom, wrapping and responsive layouts agree.
    Object.assign(identity.style, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px` });
    Object.assign(shell.style, { left: `${origin.surface.left}px`, top: `${origin.surface.top}px`, width: `${origin.surface.width}px`, height: `${origin.surface.height}px` });
    const transition = { duration: duration.slower, ease: ease.out };
    const fade = animate(backdrop, { opacity: [1, 0] }, transition);
    const collapse = animate(shell, {
      transform: ["translate(0px, 0px) scale(1, 1)", `translate(${to.left - origin.surface.left}px, ${to.top - origin.surface.top}px) scale(${to.width / origin.surface.width}, ${to.height / origin.surface.height})`],
      opacity: [1, 0],
    }, transition);
    const move = animate(0, 1, { ...transition,
      onUpdate: progress => {
        identity.style.transform = `translate(${from.left + (to.left - from.left) * progress - to.left}px, ${from.top + (to.top - from.top) * progress - to.top}px)`;
        identity.style.opacity = "1";
      },
      onComplete,
    });
    // End safely if viewport geometry changes during the brief transfer.
    window.addEventListener("resize", onComplete, { once: true });
    window.addEventListener("scroll", onComplete, { once: true });
    return () => { fade.stop(); collapse.stop(); move.stop(); window.removeEventListener("resize", onComplete); window.removeEventListener("scroll", onComplete); };
  }, [origin, destination, reduced, onComplete]);

  return createPortal(<div className={styles.overlay} aria-hidden>
    <div ref={scrim} className={styles.scrim} />
    <div ref={surface} className={styles.surface} />
    <div ref={traveler} className={styles.identity}>
      <BookingAvatar src={design17PatientAvatar(member)} name={member.patient.name} colorfulInitials />
      <div><strong>{member.patient.name}</strong><span>{memberDescription(member.patient)}</span></div>
    </div>
  </div>, document.body);
}
