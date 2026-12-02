"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import type { AuthIdentity } from "../../design15/auth";
import { patientErrors, patientForIdentity } from "../../design15/model";
import type { PatientDraft } from "../../design7/model";
import styles from "./MemberSelection.module.css";

export default function NewMemberForm({ identity, busy, onSave }: {
  identity: AuthIdentity;
  busy: boolean;
  onSave: (patient: PatientDraft) => boolean;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  // The legacy draft requires a relationship; no relationship is inferred or requested here.
  const [patient, setPatient] = useState(() => ({ ...patientForIdentity(identity), relation: "other" as const }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const next = { ...patient, name: patient.name.trim(), age: patient.age.trim() };
    const validation = patientErrors(next, identity);
    setErrors(validation);
    if (Object.keys(validation).length) {
      form.current?.querySelector<HTMLElement>(`[name="${Object.keys(validation)[0]}"]`)?.focus();
      return;
    }
    if (!onSave(next)) setErrors({ save: "We couldn’t add this member. Please try again." });
  };
  return <form id={`${id}-form`} ref={form} className={styles.form} onSubmit={submit} noValidate>
    <div className={styles.formFields}>
      <p className={styles.helper}>Add their details to book this appointment.</p>
      <label htmlFor={`${id}-name`}>Full name
        <input id={`${id}-name`} name="name" autoComplete="name" maxLength={80} value={patient.name} disabled={busy} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? `${id}-name-error` : undefined} onChange={event => setPatient({ ...patient, name: event.target.value })} />
        {errors.name && <span className={styles.error} id={`${id}-name-error`}>{errors.name}</span>}
      </label>
      <div className={styles.fieldPair}>
        <label htmlFor={`${id}-gender`}>Gender
          <select id={`${id}-gender`} name="gender" value={patient.gender} disabled={busy} aria-invalid={Boolean(errors.gender)} aria-describedby={errors.gender ? `${id}-gender-error` : undefined} onChange={event => setPatient({ ...patient, gender: event.target.value as PatientDraft["gender"] })}>
            <option value="">Select gender</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option>
          </select>
          {errors.gender && <span className={styles.error} id={`${id}-gender-error`}>{errors.gender}</span>}
        </label>
        <label htmlFor={`${id}-age`}>Age (years)
          <input id={`${id}-age`} name="age" inputMode="numeric" maxLength={3} value={patient.age} disabled={busy} aria-invalid={Boolean(errors.age)} aria-describedby={errors.age ? `${id}-age-error` : undefined} onChange={event => setPatient({ ...patient, age: event.target.value.replace(/\D/g, "") })} />
          {errors.age && <span className={styles.error} id={`${id}-age-error`}>{errors.age}</span>}
        </label>
      </div>
      {(errors.save || errors.identity) && <p className={styles.error} role="alert">{errors.save ?? errors.identity}</p>}
    </div>
    <footer className={styles.footer}><button type="submit" className={styles.primary} disabled={busy}>Save & continue</button></footer>
  </form>;
}
