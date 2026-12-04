"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Info } from "lucide-react";
import { normalizeAuthIdentity, type AuthIdentity } from "../../design15/auth";
import { patientErrors, patientForIdentity } from "../../design15/model";
import type { PatientDraft } from "../../design7/model";
import { ageFromDateOfBirth, localDateValue } from "../../memberRegistration";
import styles from "./MemberSelection.module.css";
import formStyles from "./MemberForm.module.css";
import MemberTextField from "./MemberTextField";
import PincodeField from "./PincodeField";

export default function NewMemberForm({ identity, accountPhone, busy, active, firstMember = false, onLinkUsingMrn, onSave }: {
  firstMember?: boolean;
  identity: AuthIdentity;
  accountPhone?: string;
  busy: boolean;
  active: boolean;
  onLinkUsingMrn: () => void;
  onSave: (patient: PatientDraft) => boolean;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  // The legacy draft requires a relationship; no relationship is inferred or requested here.
  const [patient, setPatient] = useState(() => ({
    ...patientForIdentity(identity),
    // Email/demo sign-ins use the presentation account's phone until the account API is connected.
    phone: identity.method === "mobile" ? identity.value : normalizeAuthIdentity("mobile", accountPhone ?? "")?.value ?? "9876543210",
    email: identity.method === "email" && !identity.value.endsWith("@nh.example") ? identity.value : "",
    dateOfBirth: "", pincode: "", relation: "other" as const,
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const next = { ...patient, name: patient.name.trim(), email: patient.email.trim(), age: ageFromDateOfBirth(patient.dateOfBirth) ?? "" };
    const validation = patientErrors(next, identity);
    if (validation.dateOfBirth) delete validation.age;
    setErrors(validation);
    if (Object.keys(validation).length) {
      form.current?.querySelector<HTMLElement>(`[name="${Object.keys(validation)[0]}"]`)?.focus();
      return;
    }
    if (!onSave(next)) setErrors({ save: "We couldn’t add this member. Please try again." });
  };
  return <form id={`${id}-form`} ref={form} className={styles.form} hidden={!active} onSubmit={submit} noValidate onChange={event => {
    const field = event.target;
    if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) setErrors(previous => { const next = { ...previous }; delete next[field.name]; return next; });
  }}>
    <div className={`${styles.formFields} ${formStyles.registrationBody}`}>
      {firstMember && <p className={formStyles.description}>Tell us who this appointment is for.</p>}
      <div className={formStyles.notice}>
        <Info aria-hidden />
        <p>A one-time registration fee of ₹100 applies for each new member.<span className={formStyles.mobileRegistrationLink}><br />If you’re already registered, <button className={formStyles.textButton} type="button" disabled={busy} onClick={onLinkUsingMrn}>Link using MRN</button>.</span></p>
      </div>
      <div className={formStyles.registrationGrid}>
      <MemberTextField id={`${id}-name`} name="name" label="Full name" required autoComplete="name" maxLength={80} value={patient.name} disabled={busy} error={errors.name} onChange={event => setPatient({ ...patient, name: event.target.value })} />
      <div className={formStyles.demographicRow} role="group" aria-label="Date of birth and gender">
      <MemberTextField id={`${id}-dateOfBirth`} name="dateOfBirth" label="Date of birth" type="date" inputMode="numeric" autoComplete="bday" required max={localDateValue()} value={patient.dateOfBirth} disabled={busy} error={errors.dateOfBirth} onClick={event => {
        // Open the device's date selector from the whole field, not just its calendar icon.
        try { event.currentTarget.showPicker?.(); } catch { /* Keep native entry when this browser cannot open a picker programmatically. */ }
      }} onChange={event => setPatient({ ...patient, dateOfBirth: event.target.value })} />
      <fieldset className={formStyles.gender} disabled={busy} data-error={Boolean(errors.gender) || undefined} aria-describedby={errors.gender ? `${id}-gender-error` : undefined}>
        <legend>Gender <span className={formStyles.required} aria-hidden>*</span></legend>
        <div className={formStyles.genderOptions}>
          {(["male", "female", "other"] as const).map(gender => <label key={gender} className={formStyles.genderOption}>
            <input type="radio" name="gender" value={gender} required checked={patient.gender === gender} onChange={() => setPatient({ ...patient, gender })} />
            <span>{gender[0].toUpperCase() + gender.slice(1)}</span>
          </label>)}
        </div>
        {errors.gender && <p className={formStyles.error} id={`${id}-gender-error`} role="alert">{errors.gender}</p>}
      </fieldset>
      </div>
      <div className={formStyles.contactRow} role="group" aria-label="Contact details">
      {([
        { name: "phone", label: "Mobile number", type: "tel", autoComplete: "tel-national", maxLength: 10 },
        { name: "email", label: "Email address (optional)", type: "email", autoComplete: "email", maxLength: 160 },
      ] as const).map(field => <MemberTextField key={field.name} id={`${id}-${field.name}`} name={field.name} label={field.label} type={field.type} autoComplete={field.autoComplete} inputMode={field.name === "email" ? "email" : "numeric"} required={field.name === "phone"} maxLength={field.maxLength} readOnly={field.name === "phone"} value={patient[field.name]} disabled={busy || field.name === "phone"} error={errors[field.name]}
        prefix={field.name === "phone" ? <><span>🇮🇳</span> +91</> : undefined}
        helper={field.name === "phone" ? "All communications will be done on this mobile number." : undefined}
        onChange={field.name === "email" ? event => setPatient({ ...patient, email: event.target.value }) : undefined} />)}
      </div>
      {active && <PincodeField id={`${id}-pincode`} value={patient.pincode} error={errors.pincode} disabled={busy} onChange={pincode => { setPatient(previous => ({ ...previous, pincode })); setErrors(previous => { const next = { ...previous }; delete next.pincode; return next; }); }} />}
      </div>
      {(errors.save || errors.identity) && <p className={styles.error} role="alert">{errors.save ?? errors.identity}</p>}
    </div>
    <footer className={`${styles.footer} ${formStyles.registrationFooter}`}>
      <p className={formStyles.desktopRegistrationLink}>If you’re already registered, <button className={formStyles.textButton} type="button" disabled={busy} onClick={onLinkUsingMrn}>Link using MRN</button></p>
      <button type="submit" className={styles.primary} disabled={busy}>Add & continue</button>
    </footer>
  </form>;
}
