import React from "react";
import styles from "./Skeleton.module.css";

/**
 * Skeleton.
 *
 * shadcn's is one div you shape entirely with utility classes. That works
 * because Tailwind is there; with CSS Modules the equivalent would push a
 * raw width and height into every call site, which is exactly what the
 * project forbids. So the shape is a prop and the sizes come off the scale.
 *
 * The philosophy carries over: this is a primitive, not a catalogue. There
 * is no SkeletonCard here -- a card's placeholder is composed from these in
 * the component that owns the card, because only that component knows what
 * its own layout looks like. 59 skeleton class names across 14 files exist
 * today precisely because there was nothing to compose from.
 *
 * A skeleton stands in for content that is coming. If nothing is coming,
 * the answer is EmptyState.
 */
export type SkeletonVariant = "text" | "rect" | "circle";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;
  /** Any CSS length. Defaults to filling the inline axis. */
  width?: string;
  /** `text` derives its height from the type scale; others need one. */
  height?: string;
  radius?: "sm" | "md" | "lg" | "xl" | "full";
  /** `text` only: renders this many lines, the last one short. */
  lines?: number;
}

export function Skeleton({
  variant = "rect",
  width,
  height,
  radius,
  lines = 1,
  className = "",
  style,
  ...props
}: SkeletonProps) {
  const resolvedRadius = radius ?? (variant === "circle" ? "full" : "md");

  if (variant === "text" && lines > 1) {
    return (
      <div
        className={[styles.stack, className].filter(Boolean).join(" ")}
        aria-hidden="true"
        style={style}
        {...props}
      >
        {Array.from({ length: lines }, (_, i) => (
          <span
            key={i}
            className={`${styles.skeleton} ${styles.text} ${styles[`r_${resolvedRadius}`]}`}
            /* The last line stops short, which is what makes a block read as
               a paragraph rather than a grey rectangle. */
            data-last={i === lines - 1 ? "true" : undefined}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={[
        styles.skeleton,
        styles[variant],
        styles[`r_${resolvedRadius}`],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
      style={{ width, height, ...style }}
      {...props}
    />
  );
}

export interface SkeletonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** What is loading, for assistive tech. */
  label?: string;
  children: React.ReactNode;
}

/**
 * Wraps a set of skeletons in one busy region. Without this each placeholder
 * is individually hidden and a screen reader is told nothing at all.
 */
export function SkeletonGroup({
  label = "Loading content",
  className = "",
  children,
  ...props
}: SkeletonGroupProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={className}
      {...props}
    >
      {children}
    </div>
  );
}
