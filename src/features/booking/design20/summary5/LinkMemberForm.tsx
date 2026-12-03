"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Info } from "lucide-react";
import type { AuthIdentity } from "../../design15/auth";
import type { PatientDraft } from "../../design7/model";
import { isDemoMemberMrn, verifiedDemoMrnMember } from "../../demoMrnLink";
import MemberTextField from "./MemberTextField";
import styles from "./MemberSelection.module.css";
import formStyles from "./MemberForm.module.css";

export default function LinkMemberForm({ identity, busy, onRegister, onLink }: {
  identity: AuthIdentity;
  busy: boolean;
  onRegister: () => void;
  onLink: (patient: PatientDraft) => boolean;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [mrn, setMrn] = useState("");
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const focusField = (name: string) => requestAnimationFrame(() => form.current?.querySelector<HTMLInputElement>(`[name="${name}"]`)?.focus());
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy || submitting.current) return;
    if (!verifying) {
      if (!isDemoMemberMrn(mrn)) {
        setError("Enter a valid member MRN.");
        focusField("mrn");
        return;
      }
      setError(""); setVerifying(true); focusField("code");
      return;
    }
    const member = verifiedDemoMrnMember(mrn, code, identity);
    if (!member) { setError("That code doesn’t match. Please try again."); focusField("code"); return; }
    submitting.current = true;
    if (!onLink(member)) { submitting.current = false; setError("We couldn’t link this member. Please try again."); }
  };
  return <form ref={form} className={styles.form} onSubmit={submit} noValidate>
    <div className={styles.formFields}>
      <p className={formStyles.description}>{verifying ? "Verify the mobile number associated with this MRN to link the member." : "Enter the MRN of a registered member to add them as a dependent."}</p>
      <div className={formStyles.notice}><Info aria-hidden /><p>After verification, all records linked to this MRN will be transferred to the new mobile number.</p></div>
      {!verifying ? <MemberTextField id={`${id}-mrn`} name="mrn" label="Member MRN" required inputMode="numeric" autoComplete="off" maxLength={20} value={mrn} disabled={busy} error={error} onChange={event => { setMrn(event.target.value.replace(/\D/g, "")); setError(""); }} /> : <>
        <div className={formStyles.mrnSummary}><span>Member MRN <strong>{mrn}</strong></span><button type="button" className={formStyles.textButton} disabled={busy} onClick={() => { setVerifying(false); setCode(""); setError(""); focusField("mrn"); }}>Change</button></div>
        <MemberTextField id={`${id}-code`} name="code" label="Verification code" required inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} disabled={busy} error={error} helper="Enter the 6-digit code for the mobile number linked to this MRN." onChange={event => { setCode(event.target.value.replace(/\D/g, "")); setError(""); }} />
      </>}
    </div>
    <footer className={styles.footer}>
      <button type="submit" className={styles.primary} disabled={busy || (verifying ? code.length !== 6 : !mrn)}> {verifying ? "Verify & link member" : "Proceed"}</button>
      <p className={formStyles.switchPath}>Not a registered member? <button type="button" className={formStyles.textButton} disabled={busy} onClick={onRegister}>Register now</button></p>
    </footer>
  </form>;
}
