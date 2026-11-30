import React from "react";
import styles from "./CountBadge.module.css";

/**
 * CountBadge -- a number, usually riding on an icon.
 *
 * shadcn has no equivalent; its Badge is the static-label kind. The count
 * behaviours below (overflow cap, hide-at-zero, dot mode, anchoring to a
 * parent) are the ones Material and Ant both settled on, and they are what
 * makes this a separate component from Badge rather than a variant of it:
 * none of them mean anything for a text label.
 *
 * Two layouts:
 *
 *   standalone  sits inline, in a tab label or a list row.
 *   overlay     wrap the thing it counts. The wrapper owns the positioning,
 *               so the icon inside needs no knowledge of the badge.
 */
export type CountBadgeTone = "brand" | "emergency" | "neutral";
export type CountBadgeSize = "sm" | "md";

export interface CountBadgeProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  count: number;
  /** Above this, renders `{max}+`. */
  max?: number;
  tone?: CountBadgeTone;
  size?: CountBadgeSize;
  /** By default a zero count renders nothing, which is what callers want. */
  showZero?: boolean;
  /** Ignore the number and render a bare dot -- "something is new". */
  dot?: boolean;
  /**
   * What the number means, for screen readers: "unread notifications".
   * Without it the badge announces as a bare digit next to an icon.
   */
  label?: string;
  /** Announce changes. Leave off for counts that change while scrolling. */
  live?: boolean;
}

export function CountBadge({
  count,
  max = 99,
  tone = "brand",
  size = "md",
  showZero = false,
  dot = false,
  label,
  live = false,
  className = "",
  ...props
}: CountBadgeProps) {
  if (!dot && count <= 0 && !showZero) return null;

  const clamped = Math.max(0, Math.floor(count));
  const display = clamped > max ? `${max}+` : String(clamped);
  const accessible = label ? `${clamped} ${label}` : undefined;

  return (
    <span
      className={[styles.countBadge, styles[size], dot ? styles.dot : "", className]
        .filter(Boolean)
        .join(" ")}
      data-tone={tone}
      /* The visible text is a truncated number ("99+"), so where a real
         label exists the element is relabelled and the digits hidden,
         rather than letting a reader announce "ninety nine plus". */
      role={accessible ? "status" : undefined}
      aria-label={accessible}
      aria-live={live ? "polite" : undefined}
      {...props}
    >
      {!dot && (
        <span aria-hidden={accessible ? "true" : undefined}>{display}</span>
      )}
    </span>
  );
}

export interface CountBadgeAnchorProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  /** The thing being counted -- an icon, an avatar, a button. */
  children: React.ReactNode;
  /** The CountBadge. Positioned by this wrapper, not by itself. */
  badge: React.ReactNode;
  placement?: "top-right" | "top-left" | "bottom-right" | "bottom-left";
}

/** Anchors a CountBadge to a corner of whatever it wraps. */
export function CountBadgeAnchor({
  children,
  badge,
  placement = "top-right",
  className = "",
  ...props
}: CountBadgeAnchorProps) {
  return (
    <span
      className={[styles.anchor, className].filter(Boolean).join(" ")}
      data-placement={placement}
      {...props}
    >
      {children}
      <span className={styles.anchored}>{badge}</span>
    </span>
  );
}
