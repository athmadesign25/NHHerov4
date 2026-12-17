"use client";

import React from "react";
import styles from "./DetailReadingBlocks.module.css";

export function DetailParagraph({ children, spaceAfter = false }: { children: React.ReactNode; spaceAfter?: boolean }) {
  return <p className={spaceAfter ? `${styles.paragraph} ${styles.spaceAfter}` : styles.paragraph}>{children}</p>;
}

export interface DetailBulletListProps {
  items: React.ReactNode[];
  marginTop?: "none" | "sm" | "md";
  className?: string;
}

export function DetailBulletList({
  items,
  marginTop = "sm",
  className = "",
}: DetailBulletListProps) {
  if (!items.length) return null;

  const spacingClass =
    marginTop === "md"
      ? styles.bulletMarginMd
      : marginTop === "sm"
      ? styles.bulletMarginSm
      : "";

  return (
    <ul className={`${styles.bulletList} ${spacingClass} ${className}`.trim()}>
      {items.map((item, idx) => (
        <li key={idx} className={styles.bulletItem}>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export interface DetailSimpleFact {
  label: string;
  value: React.ReactNode;
}

export interface DetailSimpleFactsRowProps {
  items: DetailSimpleFact[];
  className?: string;
}

export function DetailSimpleFactsRow({
  items,
  className = "",
}: DetailSimpleFactsRowProps) {
  if (!items.length) return null;

  return (
    <div className={`${styles.simpleFactsGrid} ${className}`.trim()}>
      {items.map((item, idx) => (
        <div key={idx} className={styles.simpleFactItem}>
          <span className={styles.simpleFactLabel}>{item.label}</span>
          <span className={styles.simpleFactVal}>{item.value}</span>
        </div>
      ))}
    </div>
  );
}

export interface DetailStepItem {
  title?: string;
  subtitle?: string;
  description: string;
}

export interface DetailNumberedStepsProps {
  steps: DetailStepItem[];
  headerTitle?: string;
  headerBadge?: string;
  className?: string;
}

export function DetailNumberedSteps({
  steps,
  headerTitle,
  headerBadge,
  className = "",
}: DetailNumberedStepsProps) {
  if (!steps.length) return null;

  return (
    <div className={`${styles.stepsContainer} ${className}`.trim()}>
      {(headerTitle || headerBadge) && (
        <div className={styles.stepsHeaderRow}>
          {headerTitle && <h3 className={styles.stepsHeaderTitle}>{headerTitle}</h3>}
          {headerBadge && <span className={styles.stepsHeaderBadge}>{headerBadge}</span>}
        </div>
      )}

      <div className={styles.approachSequence}>
        {steps.map((step, i) => (
          <div key={i} className={styles.approachStepItem}>
            <div className={styles.stepNumCol}>
              <span className={styles.stepBadge}>{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div className={styles.stepInfoCol}>
              {step.title && (
                <h3 className={styles.stepTitle}>
                  <span>{step.title}</span>
                  {step.subtitle && (
                    <span className={styles.stepSubtitle}>&middot; {step.subtitle}</span>
                  )}
                </h3>
              )}
              <p className={styles.stepDesc}>{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
