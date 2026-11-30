import React from "react";
import styles from "./Badge.module.css";

/**
 * Badge -- a non-interactive marker attached to content.
 *
 * Three things in this codebase look alike and are not the same component:
 *
 *   Badge       states a fact about the thing it sits on. "NABH Accredited",
 *               "24x7", "New". Never clickable, never removable.
 *   Tag/chip    a category the user can act on -- filter, select, remove.
 *               That already exists as ControlChip in ui/search-location,
 *               which is the most state-complete control in the repo.
 *               Badge deliberately does not absorb it: the moment a marker
 *               becomes clickable it needs hover, active, selected, focus
 *               and a disabled state, and a static label needs none of them.
 *   CountBadge  a number, usually overlaid on an icon. Different anatomy --
 *               circular, min-width rather than padding, overflows to "99+".
 *
 * Variant/tone rather than shadcn's single flat `variant` list: shadcn ships
 * default|secondary|destructive|outline, which conflates "how loud" with
 * "what colour". Splitting them means a new semantic colour costs one row,
 * not three.
 */
export type BadgeTone =
  | "neutral"
  | "brand"
  | "success"
  | "warning"
  | "danger"
  | "emergency"
  | "executive";

export type BadgeVariant = "solid" | "soft" | "outline";
export type BadgeSize = "sm" | "md";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** Leading icon. Decorative -- the label carries the meaning. */
  icon?: React.ReactNode;
  /** A small filled circle before the label, for status lists. */
  dot?: boolean;
  /** Pill by default; `square` suits a corner marker on a card. */
  shape?: "pill" | "square";
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      className = "",
      tone = "neutral",
      variant = "soft",
      size = "md",
      shape = "pill",
      icon,
      dot = false,
      children,
      ...props
    },
    ref,
  ) => (
    <span
      ref={ref}
      className={[styles.badge, styles[size], styles[shape], className]
        .filter(Boolean)
        .join(" ")}
      data-tone={tone}
      data-variant={variant}
      {...props}
    >
      {dot && <span className={styles.dot} aria-hidden="true" />}
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </span>
  ),
);

Badge.displayName = "Badge";
