import React from "react";
import styles from "./StatStrip.module.css";

/**
 * StatStrip -- a row of big-number / label pairs.
 *
 * `value` is a number plus an optional prefix and suffix, not a formatted
 * string. The existing stats carry "5K+" and "2.5L+" as display text, which
 * RollingNumber then reverse-parses with a regex to get a number back so it
 * can count up. That round trip is why the COE stat silently does not
 * animate, and it cannot be localised -- "L" for lakh is not a separator any
 * Intl locale produces. A CMS should send {amount: 500000} and let the
 * component decide how to write it.
 *
 * `display` is still accepted for content that genuinely is not a number
 * ("24x7", "A+"). It wins when both are given.
 */
export interface StatItem {
  /** The number itself. Formatted on render, per `format`. */
  amount?: number;
  /** Pre-formatted, for values that are not numbers. */
  display?: string;
  prefix?: string;
  suffix?: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
}

export type StatStripFormat = "plain" | "compact-in" | "compact";

export interface StatStripProps extends React.HTMLAttributes<HTMLDListElement> {
  items: StatItem[];
  /**
   * `compact-in` uses the Indian numbering system -- 5,00,000 becomes "5L".
   * `compact` is the international one: "500K".
   */
  format?: StatStripFormat;
  columns?: 2 | 3 | 4;
  align?: "left" | "center";
  surface?: "light" | "dark" | "media";
  size?: "sm" | "md" | "lg";
  dividers?: boolean;
}

function formatAmount(amount: number, format: StatStripFormat): string {
  if (format === "plain") return new Intl.NumberFormat("en-IN").format(amount);
  if (format === "compact") {
    return new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(amount);
  }
  // Lakh and crore. Intl has no compact notation for en-IN, so the two
  // thresholds are spelled out rather than faked with a US-compact call.
  if (amount >= 10000000) return `${trim(amount / 10000000)}Cr`;
  if (amount >= 100000) return `${trim(amount / 100000)}L`;
  if (amount >= 1000) return `${trim(amount / 1000)}K`;
  return new Intl.NumberFormat("en-IN").format(amount);
}

/** 2.50 -> "2.5", 5.0 -> "5". */
function trim(n: number): string {
  return String(Number(n.toFixed(1)));
}

export function StatStrip({
  items,
  format = "compact-in",
  columns = 4,
  align = "left",
  surface = "light",
  size = "md",
  dividers = false,
  className = "",
  ...props
}: StatStripProps) {
  return (
    <dl
      className={[
        styles.strip,
        styles[align],
        styles[size],
        dividers ? styles.dividers : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      data-surface={surface}
      data-columns={columns}
      {...props}
    >
      {items.map((item, i) => {
        const value =
          item.display ??
          (item.amount !== undefined ? formatAmount(item.amount, format) : "");
        return (
          /* One wrapper per pair so the grid lays out pairs, not an
             alternating run of dt and dd. */
          <div className={styles.item} key={i}>
            {item.icon && (
              <span className={styles.icon} aria-hidden="true">
                {item.icon}
              </span>
            )}
            <dd className={styles.value}>
              {item.prefix && <span className={styles.affix}>{item.prefix}</span>}
              {value}
              {item.suffix && <span className={styles.affix}>{item.suffix}</span>}
            </dd>
            <dt className={styles.label}>{item.label}</dt>
          </div>
        );
      })}
    </dl>
  );
}
