"use client";

import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import { useId, useRef, useState, type FormEvent } from "react";
import { Info } from "lucide-react";
import OtpResend from "@/features/auth/OtpResend";
import type { AuthIdentity } from "../../design15/auth";
import type { PatientDraft } from "../../design7/model";
import { demoMrnCodeDestinations, verifiedDemoMrnMember } from "../../demoMrnLink";
import MemberTextField from "./MemberTextField";
import styles from "./MemberSelection.module.css";
import formStyles from "./MemberForm.module.css";

export default function LinkMemberForm({ identity, busy, active, verifying, onVerify, onChangeMrn, onRegister, onLink }: {
  identity: AuthIdentity;
  busy: boolean;
  active: boolean;
  verifying: boolean;
  onVerify: (focusCode: () => void) => void;
  onChangeMrn: (focusMrn: () => void) => void;
  onRegister: () => void;
  onLink: (patient: PatientDraft) => boolean;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [mrn, setMrn] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [delivery, setDelivery] = useState<"both" | "SMS" | "Email">("both");
  const destinations = demoMrnCodeDestinations(mrn);
  const submitting = useRef(false);
  const focusField = (name: string) => form.current?.querySelector<HTMLInputElement>(`[name="${name}"]`)?.focus({ preventScroll: true });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy || submitting.current) return;
    if (!verifying) {
      if (!destinations) {
        setError("We couldn’t find that MRN. Check the number and try again.");
        focusField("mrn");
        return;
      }
      setDelivery("both"); setError(""); setCode(""); onVerify(() => focusField("code"));
      return;
    }
    const member = verifiedDemoMrnMember(mrn, code, identity);
    if (!member) { setError("That code doesn’t match. Please try again."); focusField("code"); return; }
    submitting.current = true;
    if (!onLink(member)) { submitting.current = false; setError("We couldn’t link this member. Please try again."); }
  };
  return <form ref={form} className={styles.form} hidden={!active} onSubmit={submit} noValidate>
    <div className={styles.formFields}>
      {!verifying ? <>
        <p className={formStyles.description}>Enter the MRN of a registered member to add them as a dependent.</p>
        <div className={formStyles.notice}><Info aria-hidden /><p>After verification, all records linked to this MRN will be transferred to the new mobile number.</p></div>
        <MemberTextField id={`${id}-mrn`} name="mrn" label="Member MRN" required inputMode="numeric" autoComplete="off" value={mrn} disabled={busy} error={error} onChange={event => { setMrn(event.target.value.replace(/\D/g, "")); setError(""); }} />
      </> : <>
        {destinations && <p className={formStyles.description}>
          Enter the verification code sent to {delivery !== "Email" && <>the mobile number ending in <strong>{destinations.mobileEnding}</strong></>}
          {delivery === "both" && " and "}{delivery !== "SMS" && <strong>{destinations.email}</strong>}.
        </p>}
        <div className={formStyles.mrnSummary}><span>MRN <strong>{mrn}</strong></span><button type="button" className={formStyles.textButton} disabled={busy} onClick={() => { setCode(""); setError(""); onChangeMrn(() => focusField("mrn")); }}><BookingActionLabel>Change MRN</BookingActionLabel></button></div>
        <MemberTextField id={`${id}-code`} name="code" label="Verification code" required inputMode="numeric" autoComplete="one-time-code" value={code} disabled={busy} error={error} onChange={event => { setCode(event.target.value.replace(/\D/g, "")); setError(""); }} />
        {active && <OtpResend method="mrn" onResend={channel => {
          setDelivery(channel === "Email" ? "Email" : "SMS");
          setCode(""); setError(""); focusField("code");
        }} />}
      </>}
    </div>
    <footer className={styles.footer}>
      <button type="submit" className={styles.primary} disabled={busy || (verifying ? !code : !mrn)}>{verifying ? "Verify and link member" : "Send verification code"}</button>
      {!verifying && <p className={formStyles.switchPath}>Not a registered member? <button type="button" className={formStyles.textButton} disabled={busy} onClick={onRegister}><BookingActionLabel>Register now</BookingActionLabel></button></p>}
    </footer>
  </form>;
}
