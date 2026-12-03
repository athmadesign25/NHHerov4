"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { ChevronRight, Plus, X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import type Lenis from "lenis";
import { duration, ease } from "@/lib/motion";
import BookingAvatar from "../../shared/BookingAvatar";
import { design17PatientAvatar } from "../../design17/patients";
import type useDesign20Booking from "../useDesign20Booking";
import { memberDescription } from "./presentation";
import NewMemberForm from "./NewMemberForm";
import type { MemberTransferOrigin } from "./MemberTransfer";
import styles from "./MemberSelection.module.css";

export default function MemberSelection({ flow, selectedId, onContinue }: {
  flow: ReturnType<typeof useDesign20Booking>;
  selectedId: string | null;
  onContinue: (origin?: MemberTransferOrigin) => void;
}) {
  const { draft, busy } = flow;
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const startedOnBackdrop = useRef(false);
  const [adding, setAdding] = useState(false);
  const choosing = useRef(false);
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    const stopped = lenis?.isStopped ?? false;
    element.showModal();
    document.body.style.overflow = "hidden";
    if (!stopped) lenis?.stop();
    title.current?.focus({ preventScroll: true });
    return () => {
      element.close();
      document.body.style.overflow = overflow;
      if (!stopped) lenis?.start();
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  const back = () => {
    if (busy) return;
    if (adding) { setAdding(false); requestAnimationFrame(() => title.current?.focus()); }
    else void flow.backToSlots();
  };
  const choose = (patientId: string, row: HTMLButtonElement) => {
    if (busy || choosing.current || !draft.patients.some(entry => entry.id === patientId)) return;
    choosing.current = true;
    const identity = row.querySelector<HTMLElement>("[data-member-identity]");
    const origin = !reduced && identity && surface.current ? { identity: identity.getBoundingClientRect(), surface: surface.current.getBoundingClientRect() } : undefined;
    flow.selectPatient(patientId);
    onContinue(origin);
  };
  return <dialog ref={dialog} className={styles.dialog} aria-labelledby={`${id}-title`} data-lenis-prevent
    onCancel={event => { event.preventDefault(); back(); }}
    onPointerDown={event => { startedOnBackdrop.current = event.target === event.currentTarget; }}
    onPointerCancel={() => { startedOnBackdrop.current = false; }}
    onClick={event => {
      const backdropClick = startedOnBackdrop.current && event.target === event.currentTarget;
      startedOnBackdrop.current = false;
      if (backdropClick) back();
    }}>
    <motion.div ref={surface} className={styles.surface} initial={reduced ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : duration.emphasis, ease: ease.out }}>
      <span className={styles.handle} aria-hidden />
      <header className={styles.header}>
        <h2 ref={title} tabIndex={-1} id={`${id}-title`}>{adding ? "Add a member" : "Who are you booking for?"}</h2>
        <button type="button" className={styles.close} aria-label={adding ? "Close add member form" : "Close member selection"} disabled={busy} onClick={back}><X className={styles.closeIcon} aria-hidden /></button>
      </header>
      {adding && draft.identity ? <NewMemberForm identity={draft.identity} busy={busy} onSave={patient => {
        if (!flow.addPatient(patient)) return false;
        onContinue();
        return true;
      }} /> : <>
        <div className={styles.choices}>
          <div className={styles.members} role="group" aria-label="Choose a member">
            {draft.patients.map(entry => <button type="button" className={styles.member} key={entry.id} data-selected={selectedId === entry.id || undefined} disabled={busy} onClick={event => choose(entry.id, event.currentTarget)}>
              <span className={styles.memberIdentity} data-member-identity>
                <BookingAvatar src={design17PatientAvatar(entry)} name={entry.patient.name} colorfulInitials />
                <span className={styles.memberCopy}><strong>{entry.patient.name}</strong><small>{memberDescription(entry.patient)}</small></span>
              </span>
              <ChevronRight className={styles.chevron} size={20} aria-hidden />
            </button>)}
          </div>
          {draft.patients.length < 10 && <div className={styles.addSection}><button type="button" className={styles.add} disabled={busy} onClick={() => { setAdding(true); requestAnimationFrame(() => title.current?.focus()); }}><span className={styles.addIcon} aria-hidden><Plus size={20} /></span>Add new member</button></div>}
        </div>
      </>}
    </motion.div>
  </dialog>;
}
