"use client";

import React from "react";
import styles from "./FormField.module.css";

/**
 * FormField -- label, control, description, validation message.
 *
 * The part worth taking from shadcn's Form is not the markup, it is the id
 * wiring. shadcn generates one id per field and derives the rest from it, so
 * `htmlFor`, `aria-describedby` and `aria-invalid` can never drift from the
 * control they describe. Every hand-rolled field in this repo gets at least
 * one of those three wrong, usually aria-describedby, which is the one that
 * decides whether the error is ever read aloud.
 *
 * shadcn reaches the control through Radix's Slot. With only react-dialog
 * installed, this clones a single child element instead -- same effect, one
 * constraint: FormField takes exactly one control element as its child.
 *
 * State is derived, never passed twice. `error` being present is what makes
 * the field invalid; there is no separate `invalid` prop to contradict it.
 */
export type FormFieldState = "default" | "error" | "success" | "warning";

export interface FormFieldProps {
  label: React.ReactNode;
  /** Exactly one control: input, textarea, select, Switch. */
  children: React.ReactElement;
  /** Persistent helper text. Hidden once an error replaces it. */
  description?: React.ReactNode;
  /** Present means invalid. Announced, and it takes over from description. */
  error?: React.ReactNode;
  /** Confirmation after a successful async check ("Username available"). */
  success?: React.ReactNode;
  /** Non-blocking caution ("This clinic is 40km away"). */
  warning?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** Puts the control before the label -- for Switch and checkbox rows. */
  orientation?: "vertical" | "horizontal";
  /** Hides the label visually. It stays in the accessibility tree. */
  hideLabel?: boolean;
  id?: string;
  className?: string;
}

export function FormField({
  label,
  children,
  description,
  error,
  success,
  warning,
  required = false,
  disabled = false,
  orientation = "vertical",
  hideLabel = false,
  id,
  className = "",
}: FormFieldProps) {
  const generated = React.useId();
  const fieldId = id ?? generated;
  const descriptionId = `${fieldId}-description`;
  const messageId = `${fieldId}-message`;

  // Only one message shows, and error outranks the rest: a field that is
  // both "available" and malformed is malformed.
  const message = error ?? warning ?? success ?? null;
  const state: FormFieldState = error
    ? "error"
    : warning
      ? "warning"
      : success
        ? "success"
        : "default";

  const describedBy =
    [description ? descriptionId : null, message ? messageId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const control = React.cloneElement(
    children,
    {
      id: fieldId,
      disabled: disabled || (children.props as { disabled?: boolean }).disabled,
      "aria-describedby": describedBy,
      "aria-invalid": error ? true : undefined,
      "aria-required": required || undefined,
      /* Deliberately not forwarding `state` to the control. cloneElement
         props win over the child's own, and Switch carries its own
         data-state="checked|unchecked" -- overwriting it left every switch
         inside a FormField stuck in the off position. Nothing needed it:
         every rule in FormField.module.css keys off .field[data-state],
         the wrapper, and reaches the control by descent. */
    } as React.HTMLAttributes<HTMLElement>,
  );

  const labelNode = (
    <label
      htmlFor={fieldId}
      className={`${styles.label} ${hideLabel ? styles.srOnly : ""}`}
    >
      {label}
      {required && (
        <span className={styles.required} aria-hidden="true">
          *
        </span>
      )}
    </label>
  );

  return (
    <div
      className={[styles.field, styles[orientation], className]
        .filter(Boolean)
        .join(" ")}
      data-state={state}
      data-disabled={disabled || undefined}
    >
      {orientation === "horizontal" ? (
        <>
          <div className={styles.control}>{control}</div>
          <div className={styles.horizontalText}>
            {labelNode}
            {description && !message && (
              <p id={descriptionId} className={styles.description}>
                {description}
              </p>
            )}
            {message && (
              <p
                id={messageId}
                className={styles.message}
                /* Errors interrupt; a success or caution the user did not
                   ask about should wait its turn. */
                role={error ? "alert" : "status"}
              >
                {message}
              </p>
            )}
          </div>
        </>
      ) : (
        <>
          {labelNode}
          {description && !message && (
            <p id={descriptionId} className={styles.description}>
              {description}
            </p>
          )}
          <div className={styles.control}>{control}</div>
          {message && (
            <p
              id={messageId}
              className={styles.message}
              role={error ? "alert" : "status"}
            >
              {message}
            </p>
          )}
        </>
      )}
    </div>
  );
}

/**
 * The input itself, so a field does not have to bring its own. Styling hangs
 * off [data-state], which FormField sets, so the control never needs to be
 * told its own validity twice.
 */
export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className = "", ...props }, ref) => (
  <input
    ref={ref}
    className={[styles.input, className].filter(Boolean).join(" ")}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className = "", ...props }, ref) => (
  <textarea
    ref={ref}
    className={[styles.input, styles.textarea, className]
      .filter(Boolean)
      .join(" ")}
    {...props}
  />
));
Textarea.displayName = "Textarea";
