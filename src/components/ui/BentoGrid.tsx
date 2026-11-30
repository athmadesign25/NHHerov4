import React from "react";
import styles from "./BentoGrid.module.css";

/**
 * BentoGrid -- an asymmetric grid of cells.
 *
 * Named BentoGrid rather than BentoTrio deliberately. A component that can
 * only ever be one large cell plus two small ones has to be replaced the
 * first time a section needs four, and the repo already has five
 * independently-built bento layouts (WhyChooseNHBento, BlogBentoGrid,
 * AboutSpecialitySection, ServicesMenuCollage, AdvanceTechnology). `trio-left`
 * is one preset among several.
 *
 * All the layout lives in CSS, keyed off data-layout, so a new arrangement is
 * a grid-template-areas block and nothing else -- no span props, no arbitrary
 * values pushed into call sites. Cells place themselves by source order.
 *
 * Every preset collapses to a single column at 768px, with the feature cell
 * keeping a taller aspect so it still reads as the lead.
 */
export type BentoLayout =
  | "trio-left"
  | "trio-right"
  | "trio-top"
  | "duo"
  | "quad"
  | "quad-feature";

export interface BentoGridProps extends React.HTMLAttributes<HTMLDivElement> {
  layout?: BentoLayout;
  gap?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export function BentoGrid({
  layout = "trio-left",
  gap = "md",
  className = "",
  children,
  ...props
}: BentoGridProps) {
  return (
    <div
      className={[styles.grid, styles[`gap_${gap}`], className]
        .filter(Boolean)
        .join(" ")}
      data-layout={layout}
      {...props}
    >
      {children}
    </div>
  );
}

export interface BentoCellProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Renders as <article> when the cell is a self-contained item. */
  as?: "div" | "article" | "section" | "a";
  href?: string;
  /** Visual weight only -- position comes from source order and the layout. */
  surface?: "card" | "muted" | "media" | "brand";
  /** Lifts on hover. Only for cells that are actually clickable. */
  interactive?: boolean;
  children: React.ReactNode;
}

export function BentoCell({
  as: Tag = "div",
  surface = "card",
  interactive = false,
  className = "",
  children,
  ...props
}: BentoCellProps) {
  return (
    <Tag
      className={[styles.cell, interactive ? styles.interactive : "", className]
        .filter(Boolean)
        .join(" ")}
      data-surface={surface}
      {...(props as React.HTMLAttributes<HTMLElement>)}
    >
      {children}
    </Tag>
  );
}
