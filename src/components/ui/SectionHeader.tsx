import React from "react";
import styles from "./SectionHeader.module.css";

/**
 * SectionHeader -- eyebrow, title, subtitle, optional action.
 *
 * It did not exist. Nine section stylesheets each declare their own
 * .sectionHeader / .sectionTitle / .subtitle trio, and globals.css defines
 * .section-eyebrow twice with conflicting positioning. This is that block,
 * once.
 *
 * `eyebrowTone` exists because the one eyebrow in the system is red, all
 * caps, with a red rule under it -- which is a lot of emphasis to spend on
 * the word "SPECIALITIES". `muted` is the quieter grey version for sections
 * that need context rather than announcement. Emergency red stays reserved.
 */
export type SectionHeaderAlign = "left" | "center";
export type SectionHeaderSurface = "light" | "dark" | "media";
export type SectionHeaderSize = "sm" | "md" | "lg";
export type EyebrowTone = "brand" | "muted" | "emergency";

export interface SectionHeaderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  eyebrow?: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Sits opposite the title on wide screens, below it when narrow. */
  action?: React.ReactNode;
  align?: SectionHeaderAlign;
  surface?: SectionHeaderSurface;
  size?: SectionHeaderSize;
  eyebrowTone?: EyebrowTone;
  /** A rule under the eyebrow. The current global eyebrow always has one. */
  eyebrowRule?: boolean;
  /**
   * h2 by default. A page has one h1, so a section heading is an h2 -- but
   * nested blocks need h3, and skipping a level is a real failure for
   * anyone navigating by heading.
   */
  as?: "h1" | "h2" | "h3" | "h4";
  /** Set this and point the section's aria-labelledby at it. */
  titleId?: string;
}

export function SectionHeader({
  title,
  eyebrow,
  subtitle,
  action,
  align = "left",
  surface = "light",
  size = "md",
  eyebrowTone = "brand",
  eyebrowRule = false,
  as: Heading = "h2",
  titleId,
  className = "",
  ...props
}: SectionHeaderProps) {
  return (
    <div
      className={[styles.header, styles[align], styles[size], className]
        .filter(Boolean)
        .join(" ")}
      data-surface={surface}
      {...props}
    >
      <div className={styles.text}>
        {eyebrow && (
          <span
            className={styles.eyebrow}
            data-tone={eyebrowTone}
            data-rule={eyebrowRule ? "true" : undefined}
          >
            {eyebrow}
          </span>
        )}
        <Heading id={titleId} className={styles.title}>
          {title}
        </Heading>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
