"use client";

import type { RefObject, ReactNode } from "react";
import ResultCardGrid from "@/components/ui/ResultCardGrid";
import styles from "./DoctorResultsGrid.module.css";

interface Props {
  gridRef: RefObject<HTMLDivElement | null>;
  className: string;
  resultKey: string;
  cards: { id: string; content: ReactNode }[];
  fallback: ReactNode;
  loading: boolean;
  error: boolean;
}

export default function DoctorResultsGrid({ gridRef, className, resultKey, cards, fallback, loading, error }: Props) {
  return (
    <ResultCardGrid resultKey={resultKey} gridRef={gridRef} className={className} data-doctor-results-grid aria-busy={loading}>
      {loading || error || !cards.length ? (
        <div className={styles.fullWidth}>
          <div className={loading ? className : undefined}>{fallback}</div>
        </div>
      ) : cards.map(card => (
        <div key={card.id} className={styles.item} data-result-card>{card.content}</div>
      ))}
    </ResultCardGrid>
  );
}
