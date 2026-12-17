"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** Only crossing the entrance boundary changes the palette; scrolling inside a sheet is independent. */
export function useCatalogueTone(enabled: boolean) {
  const boundary = useRef<HTMLSpanElement>(null);
  const [pastEntrance, setPastEntrance] = useState(false);

  useLayoutEffect(() => {
    const marker = boundary.current;
    if (!enabled || !marker) return;
    setPastEntrance(marker.getBoundingClientRect().bottom < 0);
    const observer = new IntersectionObserver(([entry]) => {
      setPastEntrance(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    });
    observer.observe(marker);
    return () => observer.disconnect();
  }, [enabled]);

  const tone = enabled ? pastEntrance ? "light" : "dark" : undefined;
  return { boundary, tone } as const;
}
