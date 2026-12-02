import { useAboutReducedMotion } from "./useAboutReducedMotion";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { useMotionValue } from "framer-motion";

export function useTimelineDial(count: number) {
  const track = useRef<HTMLDivElement>(null);
  const position = useMotionValue(0);
  const reduced = useAboutReducedMotion();
  const [index, setIndex] = useState(0);
  const step = useRef(0);
  const drag = useRef<{ start: number; scroll: number } | null>(null);
  const dragged = useRef(false);

  const select = useCallback((next: number, instant = false) => {
    const el = track.current;
    if (!el || next < 0 || next >= count) return;
    const item = el.children[next] as HTMLButtonElement;
    const bounds = item.getBoundingClientRect();
    const offset = next * bounds.width;
    el.scrollTo({ left: offset, behavior: reduced || instant ? "instant" : "smooth" });
  }, [count, reduced]);

  function onScroll() {
    const el = track.current;
    if (!el || !step.current) return;
    // A resize can trigger native re-snapping before the ResizeObserver remeasures the dial.
    const bounds = el.firstElementChild?.getBoundingClientRect();
    if (!bounds || bounds.width !== step.current) return;
    const value = Math.max(0, Math.min(count - 1, el.scrollLeft / step.current));
    position.set(value);
    setIndex(Math.round(value));
  }

  useEffect(() => {
    const el = track.current;
    const item = el?.firstElementChild;
    if (!el || !(item instanceof HTMLButtonElement)) return;
    function measure() {
      if (!(item instanceof HTMLButtonElement)) return;
      const bounds = item.getBoundingClientRect();
      const size = bounds.width;
      if (size !== step.current) {
        step.current = size;
        select(Math.round(position.get()), true);
      }
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(item);
    return () => observer.disconnect();
  }, [position, select]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    dragged.current = false;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = {
      start: event.clientX,
      scroll: event.currentTarget.scrollLeft,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current || event.buttons !== 1) return;
    const distance = drag.current.start - (event.clientX);
    if (!dragged.current && Math.abs(distance) < 4) return;
    const el = event.currentTarget;
    if (!dragged.current) {
      dragged.current = true;
      el.dataset.dragging = "true";
      el.setPointerCapture(event.pointerId);
    }
    el.scrollLeft = drag.current.scroll + distance;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    drag.current = null;
    const el = event.currentTarget;
    if (!el.hasPointerCapture(event.pointerId)) return;
    el.releasePointerCapture(event.pointerId);
    const offset = el.scrollLeft;
    delete el.dataset.dragging;
    select(Math.round(offset / step.current));
  }

  return { track, position, index, reduced, select, onScroll, onPointerDown, onPointerMove, endDrag, dragged };
}
