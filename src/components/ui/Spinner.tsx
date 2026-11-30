import React from "react";
import styles from "./Spinner.module.css";

/**
 * Spinner.
 *
 * shadcn's is a spinning Loader2 glyph. This draws the arc in SVG instead,
 * for one reason: a spinner is the one thing on screen while nothing else
 * has loaded, and an icon-font round trip is the wrong dependency at that
 * moment. The arc is two circles -- a full-circle track and a dashed cap --
 * so the proportion stays right at every size without a second asset.
 *
 * `label` is announced; the element is role="status" so assistive tech
 * reports it without stealing focus. A spinner with nothing to say (one
 * sitting inside a button whose text already says "Saving...") should pass
 * decorative, not an empty label.
 */
export type SpinnerSize = "xs" | "sm" | "md" | "lg";

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize;
  /** Inherits currentColor by default, so it matches the text it sits in. */
  tone?: "current" | "brand" | "inverse" | "muted";
  label?: string;
  /** Hides it from assistive tech, for when neighbouring text says it. */
  decorative?: boolean;
}

export function Spinner({
  size = "md",
  tone = "current",
  label = "Loading",
  decorative = false,
  className = "",
  ...props
}: SpinnerProps) {
  return (
    <span
      className={[styles.spinner, styles[size], className]
        .filter(Boolean)
        .join(" ")}
      data-tone={tone}
      role={decorative ? undefined : "status"}
      aria-hidden={decorative ? "true" : undefined}
      {...props}
    >
      <svg className={styles.svg} viewBox="0 0 24 24" aria-hidden="true">
        <circle className={styles.track} cx="12" cy="12" r="9" />
        <circle className={styles.arc} cx="12" cy="12" r="9" />
      </svg>
      {!decorative && <span className={styles.srOnly}>{label}</span>}
    </span>
  );
}
