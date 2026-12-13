"use client";

import { useLayoutEffect, useRef, type ComponentPropsWithoutRef, type RefObject } from "react";
import styles from "./ResultCardGrid.module.css";

interface Props extends ComponentPropsWithoutRef<"div"> {
  gridRef?: RefObject<HTMLDivElement | null>;
  resultKey: string;
}

export default function ResultCardGrid({ gridRef: externalRef, resultKey, className = "", ...props }: Props) {
  const localRef = useRef<HTMLDivElement>(null);
  const gridRef = externalRef ?? localRef;
  const previousKey = useRef(resultKey);

  useLayoutEffect(() => {
    // CSS starts new cards on mount. Retained cards also rise when filters change.
    const replay = () => {
      const list = gridRef.current;
      if (!list || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // Rapid refinements can retain a card midway through its entrance.
      // Let it finish from its current position and replay only settled cards.
      const settled = Array.from(list.querySelectorAll<HTMLElement>(":scope > article, :scope > [data-result-card]"))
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

  return <div {...props} ref={gridRef} className={`${styles.grid} ${className}`} />;
}
