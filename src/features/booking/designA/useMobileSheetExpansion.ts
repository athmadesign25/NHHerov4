"use client";

import { useEffect, useState, type RefObject } from "react";

/** Observe intent without cancelling native touch scrolling or its momentum. */
export function useMobileSheetExpansion(surface: RefObject<HTMLElement | null>, enabled: boolean) {
  // Open at the full safe height immediately; the handle can still reduce it.
  const [expanded, setExpanded] = useState(true);
  useEffect(() => {
    const root = surface.current;
    if (!enabled || !root || expanded) return;
    let start: { x: number; y: number } | null = null;
    const begin = (event: TouchEvent) => {
      const touch = event.touches.length === 1 && !(event.target instanceof Element && event.target.closest("[popover]")) ? event.touches[0] : null;
      start = touch ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const move = (event: TouchEvent) => {
      const touch = event.touches.length === 1 ? event.touches[0] : null;
      if (!start || !touch) return;
      const up = start.y - touch.clientY;
      if (up > 8 && up > Math.abs(touch.clientX - start.x)) setExpanded(true);
    };
    const end = () => { start = null; };
    const wheel = (event: WheelEvent) => {
      if (!(event.target instanceof Element && event.target.closest("[popover]")) && !event.ctrlKey && event.deltaY > 0 && event.deltaY > Math.abs(event.deltaX)) setExpanded(true);
    };
    const scroll = (event: Event) => {
      if (event.target instanceof HTMLElement && event.target.matches('[data-appointment-scroll]') && event.target.scrollTop > 0) setExpanded(true);
    };
    // Popovers are independent surfaces; only gestures in the actual sheet
    // content should expand the sheet.
    const options = root.querySelector<HTMLElement>('[data-appointment-scroll]');
    if (!options) return;
    options.addEventListener("touchstart", begin, { passive: true });
    options.addEventListener("touchmove", move, { passive: true });
    options.addEventListener("touchend", end, { passive: true });
    options.addEventListener("touchcancel", end, { passive: true });
    options.addEventListener("wheel", wheel, { passive: true });
    options.addEventListener("scroll", scroll, { passive: true });
    return () => {
      options.removeEventListener("touchstart", begin);
      options.removeEventListener("touchmove", move);
      options.removeEventListener("touchend", end);
      options.removeEventListener("touchcancel", end);
      options.removeEventListener("wheel", wheel);
      options.removeEventListener("scroll", scroll);
    };
  }, [surface, enabled, expanded]);

  const toggle = () => {
    // A deliberate collapse starts the compact sheet at its beginning.
    if (expanded) {
      const options = surface.current?.querySelector<HTMLElement>('[data-appointment-scroll]');
      if (options) options.scrollTop = 0;
    }
    setExpanded(value => !value);
  };
  return { expanded, toggle };
}
