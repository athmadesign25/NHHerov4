"use client";

import { useLayoutEffect, useRef, type RefObject, type ReactNode } from "react";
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
  const previousKey = useRef(resultKey);

  useLayoutEffect(() => {
    // CSS starts new cards on mount. Retained cards also rise when filters change.
    const replay = () => {
      const list = gridRef.current;
      if (!list || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // Rapid refinements can retain a card midway through its entrance.
      // Let it finish from its current position and replay only settled cards.
      const settled = Array.from(list.querySelectorAll<HTMLElement>("[data-result-card]"))
        .filter(card => card.getAnimations().length === 0);
      if (!settled.length) return;
      for (const card of settled) card.dataset.restart = "";
      void getComputedStyle(settled[0]).animationName;
      for (const card of settled) delete card.dataset.restart;
    };
    if (previousKey.current !== resultKey) replay();
    previousKey.current = resultKey;
    const restore = (event: PageTransitionEvent) => { if (event.persisted) replay(); };
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, [resultKey, gridRef]);

  return (
    <div ref={gridRef} className={className} data-doctor-results-grid aria-busy={loading}>
      {loading || error || !cards.length ? (
        <div className={styles.fullWidth}>
          <div className={loading ? className : undefined}>{fallback}</div>
        </div>
      ) : cards.map(card => (
        <div key={card.id} className={styles.item} data-result-card>{card.content}</div>
      ))}
    </div>
  );
}
