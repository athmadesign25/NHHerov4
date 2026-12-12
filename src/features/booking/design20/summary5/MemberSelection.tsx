"use client";

import useSelectionDismiss from "@/components/ui/useSelectionDismiss";
import SelectionTick from "@/components/ui/SelectionTick";
import { useContext, useId, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { ArrowLeft, ChevronRight, Link as LinkIcon, Plus, X } from "lucide-react";
import { animate, motion, useReducedMotion } from "framer-motion";
import type Lenis from "lenis";
import { duration, ease } from "@/lib/motion";
import { BookingTriggerMotionContext } from "../../components/useCardDialogMotion";
import { useAppointmentSheetViewport } from "../../components/useMobileBookingSheet";
import FilterScrollArea from "@/app/search/designs/d3/FilterScrollArea";
import BookingAvatar from "../../shared/BookingAvatar";
import { design17PatientAvatar } from "../../design17/patients";
import { DEMO_LINKED_PATIENT_ID } from "../../demoMrnLink";
import type { AuthIdentity, SavedPatient } from "../../shared/types";
import { memberDescription } from "./presentation";
import NewMemberForm from "./NewMemberForm";
import LinkMemberForm from "./LinkMemberForm";
import LinkedPatientDetails from "./LinkedPatientDetails";
import type { MemberTransferOrigin } from "./MemberTransfer";
import styles from "./MemberSelection.module.css";

type MemberStep = "members" | "add" | "link" | "verify" | "linked";
const memberFlow = (step: MemberStep) => step === "members" ? "members" : step === "add" ? "add" : "mrn";
const layoutTransition = { duration: duration.emphasis, ease: ease.out };
const revealTiming = {
  delay: duration.instant * 1000, duration: duration.base * 1000,
  easing: `cubic-bezier(${ease.out.join(",")})`, fill: "backwards" as const,
};

export interface MemberSelectionFlow {
  draft: { patients: SavedPatient[]; identity: AuthIdentity | null; selectedPatientId: string | null };
  busy: boolean;
  notice?: string;
  selectPatient: (id: string) => void;
  addPatient: (patient: SavedPatient["patient"], registrationFeeDue?: boolean, id?: string) => string | null;
  openMemberSelection?: () => void;
  backToSlots?: () => void;
}

export interface MemberPickerHost {
  headingId: string;
  closeButton: RefObject<HTMLButtonElement | null>;
}

export default function MemberSelection({ flow, selectedId, onContinue, onClose, inline = false, returnsToSlots = inline, sharedBackdrop = false, headingId, host }: {
  flow: MemberSelectionFlow;
  selectedId: string | null;
  onClose?: () => void;
  onContinue: (origin?: MemberTransferOrigin, feedback?: string) => void;
  inline?: boolean;
  returnsToSlots?: boolean;
  sharedBackdrop?: boolean;
  headingId?: string;
  host?: MemberPickerHost;
}) {
  const { draft, busy } = flow;
  const id = useId();
  const titleId = host?.headingId ?? headingId ?? `${id}-title`;
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const inlineSurface = useRef<HTMLElement>(null);
  const exitFade = useRef<ReturnType<typeof animate> | null>(null);
  const startedOnBackdrop = useRef(false);
  const [needsFirstMember] = useState(() => draft.patients.length === 0);
  const [steps, setSteps] = useState<MemberStep[]>(() => [needsFirstMember ? "add" : "members"]);
  const step = steps[steps.length - 1];
  const adding = step === "add";
  const linking = step === "link" || step === "verify";
  const linked = step === "linked" ? draft.patients.find(entry => entry.id === draft.selectedPatientId) : undefined;
  const [chosenId, setChosenId] = useState<string | null>(null);
  const afterSelection = useSelectionDismiss(step === "members");
  const reduced = useReducedMotion();
  const mobile = useAppointmentSheetViewport();
  const movingFromTrigger = useContext(BookingTriggerMotionContext);
  const morphSteps = !mobile && !reduced && !movingFromTrigger;
  const leavingStep = useRef<Animation | null>(null);
  const focusAfterStep = useRef<(() => void) | undefined>(undefined);
  const previousStep = useRef(step);
  const previousDepth = useRef(steps.length);
  useLayoutEffect(() => {
    const changed = previousStep.current !== step;
    const changedFlow = memberFlow(previousStep.current) !== memberFlow(step);
    const goingBack = steps.length < previousDepth.current;
    previousStep.current = step;
    previousDepth.current = steps.length;
    const content = inline ? inlineSurface.current : surface.current;
    if (!changed || !content) return;
    leavingStep.current?.cancel();
    leavingStep.current = null;
    content.inert = false;
    if (focusAfterStep.current) focusAfterStep.current();
    else title.current?.focus({ preventScroll: true });
    focusAfterStep.current = undefined;
    if (reduced) return;
    if (mobile) {
      // A new flow enters as a sheet. Steps within MRN linking stay in place.
      const enteringFlow = changedFlow && !goingBack;
      const target = enteringFlow && !inline ? dialog.current ?? content : content;
      const reveal = target.animate(enteringFlow ? [
        { transform: "translateY(100%)" }, { transform: "translateY(0)" },
      ] : [{ opacity: 0 }, { opacity: 1 }], {
        duration: (enteringFlow ? duration.emphasis : duration.base) * 1000,
        easing: revealTiming.easing,
      });
      return () => reveal.cancel();
    }
    // Reveal the new form as one piece while the surrounding card changes shape.
    const reveal = content.animate([{ opacity: 0 }, { opacity: 1 }], revealTiming);
    return () => reveal.cancel();
  }, [step, steps.length, inline, reduced, mobile]);
  useLayoutEffect(() => () => {
    exitFade.current?.stop();
    leavingStep.current?.cancel();
  }, []);

  const navigate = (next: MemberStep[], focus?: () => void) => {
    if (busy || chosenId || leavingStep.current || exitFade.current) return;
    const commit = () => {
      focusAfterStep.current = focus;
      setSteps(next);
    };
    const content = inline ? inlineSurface.current : surface.current;
    const returningToFlow = next.length < steps.length && memberFlow(next[next.length - 1]) !== memberFlow(step);
    if (mobile && !reduced && content && returningToFlow) {
      content.inert = true;
      const sheet = inline ? content : dialog.current ?? content;
      leavingStep.current = sheet.animate([{ transform: "translateY(0)" }, { transform: "translateY(100%)" }], {
        duration: duration.moderate * 1000, easing: `cubic-bezier(${ease.standard.join(",")})`, fill: "forwards",
      });
      leavingStep.current.onfinish = commit;
      return;
    }
    if (!morphSteps || !content) { commit(); return; }
    content.inert = true;
    leavingStep.current = content.animate([{ opacity: getComputedStyle(content).opacity }, { opacity: 0 }], {
      duration: duration.instant * 1000, easing: `cubic-bezier(${ease.standard.join(",")})`, fill: "forwards",
    });
    leavingStep.current.onfinish = commit;
  };
  const goTo = (next: MemberStep, focus?: () => void) => navigate([...steps, next], focus);
  const back = (focus?: () => void) => navigate(steps.slice(0, -1), focus);

  const finish = (origin?: MemberTransferOrigin, feedback?: string) => {
    const picker = inline ? inlineSurface.current : dialog.current;
    if (!returnsToSlots || reduced || !picker) {
      onContinue(origin, feedback);
      return;
    }
    if (exitFade.current) return;
    picker.inert = true;
    exitFade.current = animate(picker, mobile ? { y: "100%" } : { opacity: 0 }, {
      duration: mobile ? duration.moderate : duration.instant, ease: ease.standard,
      onComplete: () => onContinue(undefined, feedback),
    });
  };
  useLayoutEffect(() => {
    if (inline || host) title.current?.focus({ preventScroll: true });
  }, [inline, host]);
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
  const close = () => {
    if (busy || chosenId || exitFade.current) return;
    if (linked) { finish(); return; }
    const dismiss = onClose ?? flow.backToSlots;
    const picker = dialog.current;
    if (!picker || reduced) { void dismiss?.(); return; }
    picker.inert = true;
    exitFade.current = animate(picker, mobile ? { y: "100%" } : { opacity: 0, y: 8 }, {
      duration: mobile ? duration.moderate : duration.fast, ease: ease.standard, onComplete: () => { void dismiss?.(); },
    });
  };
  const choose = (patientId: string, row: HTMLButtonElement) => {
    if (busy || chosenId || !draft.patients.some(entry => entry.id === patientId)) return;
    setChosenId(patientId);
    const identity = row.querySelector<HTMLElement>("[data-member-identity]");
    const origin = !returnsToSlots && !reduced && identity && surface.current ? { identity: identity.getBoundingClientRect(), surface: surface.current.getBoundingClientRect() } : undefined;
    flow.selectPatient(patientId);
    afterSelection(patientId !== selectedId, () => finish(origin));
  };
  const checkedMemberId = chosenId ?? selectedId;
  const canGoBack = steps.length > 1;
  const header = <header className={styles.header} data-booking-header="modal">
        {canGoBack && <button type="button" className={styles.back} aria-label="Back" disabled={busy} onClick={() => back()}>
          <ArrowLeft className={styles.headerIcon} aria-hidden />
        </button>}
        <h2 ref={title} tabIndex={-1} id={titleId}>{{
          members: "Whom are you booking for?", add: needsFirstMember ? "Add member details" : "Add new member",
          link: "Link member using MRN", verify: "Enter verification code", linked: "Member linked",
        }[step]}</h2>
        <button ref={host?.closeButton} type="button" className={styles.close} aria-label={linked ? "Close confirmation" : linking ? "Close MRN linking" : adding ? "Close add member form" : "Close member selection"} disabled={busy} onClick={close}><X aria-hidden /></button>
      </header>;
  const pickerHeading = inline && flow.notice
    ? <div>{header}<p className={styles.notice} role="status">{flow.notice}</p></div>
    : header;
  const content = <>
      {step !== "members" && pickerHeading}
      {linked ? <LinkedPatientDetails patient={linked.patient} onDone={() => finish()} /> : (adding || linking) && draft.identity ? <><NewMemberForm firstMember={needsFirstMember} identity={draft.identity} accountPhone={draft.patients.find(entry => entry.patient.relation === "self")?.patient.phone} busy={busy} active={adding} onLinkUsingMrn={() => goTo("link")} onSave={patient => {
        if (!flow.addPatient(patient)) return false;
        finish(undefined, "Member added successfully");
        return true;
      }} />{steps.includes("link") && <LinkMemberForm active={linking} verifying={step === "verify"} onVerify={focus => goTo("verify", focus)} onChangeMrn={back} identity={draft.identity} busy={busy} onRegister={() => goTo("add")} onLink={patient => {
        if (!flow.addPatient(patient, false, DEMO_LINKED_PATIENT_ID)) return false;
        // Selecting a patient unlocks slots. Keep the listing picker open until Done.
        if (inline) flow.openMemberSelection?.();
        navigate(["linked"]);
        return true;
      }} />}</> : <>
        <FilterScrollArea className={styles.choices} label="Family members" fixedHeader={pickerHeading}>
          <div className={styles.members} role="group" aria-label="Choose a member">
            {draft.patients.map(entry => <button type="button" className={styles.member} key={entry.id} data-selected={checkedMemberId === entry.id || undefined} aria-pressed={checkedMemberId === entry.id} disabled={busy} onClick={event => choose(entry.id, event.currentTarget)}>
              <span className={styles.memberIdentity} data-member-identity>
                <BookingAvatar src={design17PatientAvatar(entry)} name={entry.patient.name} colorfulInitials />
                <span className={styles.memberCopy}><strong>{entry.patient.name}</strong><small>{memberDescription(entry.patient)}</small></span>
              </span>
              <span className={styles.check} aria-hidden><SelectionTick selected={checkedMemberId === entry.id} /></span>
              {checkedMemberId !== entry.id && <ChevronRight className={styles.chevron} size={20} aria-hidden />}
            </button>)}
          </div>
        </FilterScrollArea>
        <div className={styles.addSection}>
          <button type="button" className={styles.add} disabled={busy} onClick={() => goTo("add")}><span className={styles.addIcon} aria-hidden><Plus size={20} /></span><span className={styles.memberCopy}><strong>Add new member</strong><small>Create new profile</small></span></button>
          <button type="button" className={styles.add} disabled={busy} onClick={() => goTo("link")}>
            <span className={styles.addIcon} aria-hidden><LinkIcon size={20} /></span>
            <span className={styles.memberCopy}><strong>Link an existing member</strong><small>Enter an MRN to retrieve member records</small></span>
          </button>
        </div>
      </>}
  </>;

  if (inline) return <motion.section ref={inlineSurface} layout={morphSteps} layoutDependency={step}
    transition={{ layout: layoutTransition }} className={styles.inline} aria-labelledby={titleId}
    data-appointment-members={step} data-mrn-step={linking || !!linked || undefined}>{content}</motion.section>;

  if (host) return <motion.div className={`${styles.dialog} ${styles.hosted}`} layout={morphSteps} layoutDependency={step}
    transition={{ layout: layoutTransition }} data-cart-member-step={step} data-mrn-step={linking || !!linked || undefined}>
    <div ref={surface} className={styles.surface}>{content}</div>
  </motion.div>;

  return <motion.dialog ref={dialog} layout={morphSteps} layoutDependency={step}
    initial={reduced ? false : mobile ? { y: "100%" } : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: mobile ? "0%" : 0 }}
    transition={{ duration: reduced ? 0 : duration.emphasis, ease: ease.out, layout: layoutTransition }}
    className={styles.dialog} data-member-flow={memberFlow(step)} data-shared-backdrop={sharedBackdrop || undefined} data-returns-to-slots={returnsToSlots || undefined} aria-labelledby={titleId} data-mrn-step={linking || !!linked || undefined} data-registration={adding && !linking || undefined} data-lenis-prevent
    onCancel={event => { event.preventDefault(); close(); }}
    onKeyDown={event => {
      if (event.key === "Escape" && !event.defaultPrevented) {
        event.preventDefault();
        close();
      }
    }}
    onPointerDown={event => { startedOnBackdrop.current = event.target === event.currentTarget; }}
    onPointerCancel={() => { startedOnBackdrop.current = false; }}
    onClick={event => {
      const backdropClick = startedOnBackdrop.current && event.target === event.currentTarget;
      startedOnBackdrop.current = false;
      if (backdropClick) close();
    }}>
    <div ref={surface} className={styles.surface}>{content}</div>
  </motion.dialog>;
}
