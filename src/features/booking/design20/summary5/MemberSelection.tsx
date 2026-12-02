"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Plus } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import type Lenis from "lenis";
import { duration, ease } from "@/lib/motion";
import { formatBookingDate } from "../../format";
import MemberAvatar from "../../design17/MemberAvatar";
import { design17PatientAvatar } from "../../design17/patients";
import type { BookingDoctorSummary } from "../../types";
import type useDesign20Booking from "../useDesign20Booking";
import { memberDescription } from "./presentation";
import NewMemberForm from "./NewMemberForm";
import styles from "./MemberSelection.module.css";

export default function MemberSelection({ doctor, flow, selectedId, onContinue }: {
  doctor: BookingDoctorSummary;
  flow: ReturnType<typeof useDesign20Booking>;
  selectedId: string | null;
  onContinue: () => void;
}) {
  const { draft, busy } = flow;
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [adding, setAdding] = useState(false);
  // A first-time visitor must explicitly choose; returning to this step retains their choice.
  const [choice, setChoice] = useState<string | null>(selectedId);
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
  const choose = () => {
    if (!choice || busy || !draft.patients.some(entry => entry.id === choice)) return;
    flow.selectPatient(choice);
    onContinue();
  };
  return <dialog ref={dialog} className={styles.dialog} aria-labelledby={`${id}-title`} aria-describedby={`${id}-context`} data-lenis-prevent onCancel={event => { event.preventDefault(); back(); }}>
    <motion.div className={styles.surface} initial={reduced ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : duration.emphasis, ease: ease.out }}>
      <span className={styles.handle} aria-hidden />
      <header className={styles.header}>
        <button type="button" className={styles.back} aria-label={adding ? "Back to members" : "Back to time slots"} disabled={busy} onClick={back}><ArrowLeft size={20} aria-hidden /></button>
        <div><p className={styles.eyebrow}>Your appointment</p><h2 ref={title} tabIndex={-1} id={`${id}-title`}>{adding ? "Add a member" : "Who is this appointment for?"}</h2></div>
      </header>
      <div className={styles.context} id={`${id}-context`}>
        <MemberAvatar src={doctor.img} name={doctor.name} size={40} className={styles.doctorPhoto} />
        <div><strong>{doctor.name}</strong><span>{formatBookingDate(draft.selection.date, "short")} · {draft.selection.time}</span></div>
      </div>
      {adding && draft.identity ? <NewMemberForm identity={draft.identity} busy={busy} onSave={patient => {
        if (!flow.addPatient(patient)) return false;
        onContinue();
        return true;
      }} /> : <>
        <div className={styles.choices}>
          <p className={styles.helper}>Select a member to continue.</p>
          <fieldset className={styles.members}><legend className={styles.srOnly}>Choose a member</legend>
            {draft.patients.map(entry => <label className={styles.member} key={entry.id} data-selected={choice === entry.id || undefined}>
              <input type="radio" name={`${id}-member`} value={entry.id} checked={choice === entry.id} disabled={busy} onChange={() => setChoice(entry.id)} />
              <MemberAvatar src={design17PatientAvatar(entry)} name={entry.patient.name} size={48} className={styles.avatar} />
              <span className={styles.memberCopy}><strong>{entry.patient.name}</strong><small>{memberDescription(entry.patient)}</small></span>
              <span className={styles.check} aria-hidden>{choice === entry.id && <Check size={14} />}</span>
            </label>)}
          </fieldset>
          {draft.patients.length < 10 && <button type="button" className={styles.add} disabled={busy} onClick={() => { setAdding(true); requestAnimationFrame(() => title.current?.focus()); }}><Plus size={18} aria-hidden />Add new member</button>}
        </div>
        <footer className={styles.footer}><button type="button" className={styles.primary} disabled={busy || !choice} onClick={choose}>Continue<ArrowRight size={18} aria-hidden /></button></footer>
      </>}
    </motion.div>
  </dialog>;
}
