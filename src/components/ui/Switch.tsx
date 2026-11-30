"use client";

import React from "react";
import styles from "./Switch.module.css";

/**
 * Switch -- an immediate on/off, not a form choice you submit later.
 *
 * Modelled on @radix-ui/react-switch: the same prop names (checked,
 * defaultChecked, onCheckedChange, disabled, required, name, value) and the
 * same data-state="checked|unchecked" hook, so if the Radix adoption lands
 * this becomes an import swap rather than a call-site migration. Radix is not
 * a dependency here yet -- only react-dialog is installed -- and a switch is
 * small enough to hand-roll correctly.
 *
 * Checkbox vs switch: a switch takes effect the moment it moves. If the
 * change only applies on save, it is a checkbox.
 */
export interface SwitchProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "onChange" | "value" | "defaultValue" | "children"
  > {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  required?: boolean;
  /** Submits with the surrounding form via a mirrored hidden checkbox. */
  name?: string;
  value?: string;
  size?: "sm" | "md";
  /** Labelled from outside (FormField) or in place. One of the two is needed. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      checked,
      defaultChecked = false,
      onCheckedChange,
      disabled = false,
      required = false,
      name,
      value = "on",
      size = "md",
      className = "",
      onClick,
      ...props
    },
    ref,
  ) => {
    const [uncontrolled, setUncontrolled] = React.useState(defaultChecked);
    const isControlled = checked !== undefined;
    const isOn = isControlled ? checked : uncontrolled;

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented || disabled) return;
      if (!isControlled) setUncontrolled(!isOn);
      onCheckedChange?.(!isOn);
    };

    return (
      <>
        <button
          ref={ref}
          type="button"
          role="switch"
          aria-checked={isOn}
          aria-required={required || undefined}
          disabled={disabled}
          data-state={isOn ? "checked" : "unchecked"}
          className={[styles.root, styles[size], className]
            .filter(Boolean)
            .join(" ")}
          onClick={handleClick}
          {...props}
        >
          <span className={styles.thumb} data-state={isOn ? "checked" : "unchecked"} />
        </button>
        {/* A <button> never submits a value. Radix mirrors the state into a
            hidden checkbox for exactly this; without it a switch inside a
            form is invisible to FormData. */}
        {name && (
          <input
            type="checkbox"
            name={name}
            value={value}
            checked={isOn}
            required={required}
            disabled={disabled}
            aria-hidden="true"
            tabIndex={-1}
            readOnly
            className={styles.formMirror}
          />
        )}
      </>
    );
  },
);

Switch.displayName = "Switch";
