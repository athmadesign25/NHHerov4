"use client";

import { useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import useMobileBookingSheet from "../../components/useMobileBookingSheet";
import BirthDatePicker from "./BirthDatePicker";
import MemberTextField from "./MemberTextField";
import fields from "./MemberForm.module.css";
import styles from "./BirthDatePicker.module.css";

const dateHint = "dd/mm/yyyy";

type Props = {
  id: string;
  value: string;
  disabled: boolean;
  error?: string;
  onChange: (value: string) => void;
};

export default function BirthDateField({ id, value, disabled, error, onChange }: Props) {
  const mobile = useMobileBookingSheet();
  const trigger = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const displayValue = value ? value.split("-").reverse().join("/") : "";
  const openFrom = (element: HTMLElement) => {
    trigger.current = element;
    setOpen(true);
  };
  const pickerButton = <button type="button" className={styles.calendarTrigger}
    aria-label={displayValue ? `Change date of birth, ${displayValue}` : "Choose date of birth"}
    aria-haspopup="dialog" disabled={disabled} onClick={event => openFrom(event.currentTarget)}>
    <CalendarDays aria-hidden />
  </button>;

  return <>
    {mobile ? <div className={fields.field}>
      <div className={fields.outline} data-floating="true" data-error={error ? true : undefined}>
        <button id={id} type="button" name="dateOfBirth" className={styles.mobileField}
          aria-label={`Date of birth (required), ${displayValue || "choose date"}`} aria-haspopup="dialog"
          aria-describedby={error ? `${id}-error` : undefined}
          disabled={disabled} onClick={event => openFrom(event.currentTarget)}>
          <span data-placeholder={!value || undefined}>{displayValue || dateHint}</span>
          <CalendarDays aria-hidden />
        </button>
        <label htmlFor={id} aria-hidden>Date of birth <span className={fields.required}>*</span></label>
        <fieldset className={fields.glassOutline} aria-hidden><legend>Date of birth *</legend></fieldset>
      </div>
      {error && <p className={fields.error} id={`${id}-error`} role="alert">{error}</p>}
    </div> : <div className={styles.desktopField}>
      <MemberTextField id={id} name="dateOfBirth" label="Date of birth" type="text" autoComplete="bday" required placeholder={dateHint}
        value={typed ?? displayValue} error={error}
        disabled={disabled} trailing={pickerButton} onChange={event => {
          const text = event.target.value;
          const parts = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
          if (parts) {
            setTyped(text);
            onChange(`${parts[3]}-${parts[2].padStart(2, "0")}-${parts[1].padStart(2, "0")}`);
          } else if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
            // Date-of-birth autofill can supply an ISO date.
            setTyped(null);
            onChange(text);
          } else {
            setTyped(text);
            onChange("");
          }
        }} onBlur={() => { if (value) setTyped(null); }}
        onClick={event => { event.preventDefault(); openFrom(event.currentTarget); }}
        onKeyDown={event => {
          if (event.key === " " || (event.altKey && event.key === "ArrowDown")) {
            event.preventDefault();
            openFrom(event.currentTarget);
          }
        }} />
    </div>}
    {open && <BirthDatePicker value={value} mobile={mobile} trigger={trigger}
      onDismiss={() => setOpen(false)} onChoose={date => { setTyped(null); onChange(date); setOpen(false); }} />}
  </>;
}
