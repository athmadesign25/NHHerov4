import type { InputHTMLAttributes, ReactNode } from "react";
import styles from "./MemberForm.module.css";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> & {
  id: string;
  label: string;
  helper?: string;
  error?: string;
  prefix?: ReactNode;
  trailing?: ReactNode;
};

/** Native inputs retain keyboard/autofill support inside a Material-style outline. */
export default function MemberTextField({ id, label, helper, error, prefix, trailing, ...input }: Props) {
  const describedBy = [helper && `${id}-helper`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return <div className={styles.field}>
    <div className={styles.outline} data-floating={Boolean(input.value || input.placeholder || prefix || input.type === "date") || undefined} data-error={Boolean(error) || undefined} data-readonly={input.readOnly || undefined}>
      {prefix && <span className={styles.prefix} aria-hidden>{prefix}</span>}
      <input {...input} id={id} placeholder={input.placeholder ?? " "} aria-invalid={Boolean(error)} aria-describedby={describedBy} />
      <label htmlFor={id}>{label}{input.required && <span className={styles.required} aria-hidden> *</span>}</label>
      {trailing && <span className={styles.trailing}>{trailing}</span>}
      <fieldset className={styles.glassOutline} aria-hidden="true">
        <legend>{label}{input.required && " *"}</legend>
      </fieldset>
    </div>
    {helper && <p id={`${id}-helper`} className={styles.support}>{helper}</p>}
    {error && <p id={`${id}-error`} className={styles.error} role="alert">{error}</p>}
  </div>;
}
