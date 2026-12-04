"use client";

import type { ReactNode } from "react";
import styles from "./DoctorResultsGrid.module.css";

interface Props {
  className: string;
  cards: { id: string; content: ReactNode }[];
  fallback: ReactNode;
  loading: boolean;
  error: boolean;
}

/** Keep surviving cards mounted; refresh results without projecting cards across rows. */
export default function DoctorResultsGrid({ className, cards, fallback, loading, error }: Props) {
  return <div className={`${className} ${styles.grid}`} data-doctor-results-grid aria-busy={loading}>
    {loading || error || !cards.length
      ? <div key={loading ? "loading" : error ? "error" : "empty"} className={`${styles.item} ${styles.fullWidth}`}>
          <div className={loading ? `${className} ${styles.placeholders}` : undefined} aria-busy={loading}>{fallback}</div>
        </div>
      : cards.map(card => <div key={card.id} className={styles.item}>{card.content}</div>)}
  </div>;
}
