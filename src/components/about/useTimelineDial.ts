import { useAboutReducedMotion } from "./useAboutReducedMotion";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { useMotionValue } from "framer-motion";

const readingTimeMs = 8500;
const visibleFraction = 0.75;

export function useTimelineDial(count: number) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const position = useMotionValue(0);
  const reduced = useAboutReducedMotion();
  const [index, setIndex] = useState(0);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const step = useRef(0);
  const drag = useRef<{ start: number; scroll: number } | null>(null);
  const dragged = useRef(false);

  const select = useCallback((next: number, instant = false) => {
    if (!step.current || next < 0 || next >= count) return;
    viewport.current?.scrollTo({ top: next * step.current, behavior: reduced || instant ? "instant" : "smooth" });
  }, [count, reduced]);

  useEffect(() => {
    const el = viewport.current;
    if (!el || reduced || keyboardFocus) return;

    // Give each story a full reading interval after the last scroll or gesture.
    let timer: number | undefined;
    let pressing = false;
    let visible = false;
    function schedule() {
      window.clearTimeout(timer);
      if (!visible || document.hidden || pressing) return;
      timer = window.setTimeout(() => select(Math.round(position.get()) + 1), readingTimeMs);
    }
    function hold() {
      pressing = true;
      window.clearTimeout(timer);
    }
    function release() {
      if (!pressing) return;
      pressing = false;
      schedule();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= visibleFraction;
      schedule();
    }, { threshold: visibleFraction });
    observer.observe(el);
    el.addEventListener("scroll", schedule);
    el.addEventListener("pointerdown", hold);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      el.removeEventListener("scroll", schedule);
      el.removeEventListener("pointerdown", hold);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [reduced, keyboardFocus, position, select]);

  function onScroll() {
    const el = viewport.current;
    if (!el || !step.current) return;
    // A resize can trigger native re-snapping before the ResizeObserver remeasures the dial.
    const bounds = track.current?.firstElementChild?.getBoundingClientRect();
    if (!bounds || bounds.height !== step.current) return;
    const value = Math.max(0, Math.min(count - 1, el.scrollTop / step.current));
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
      const size = bounds.height;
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
    if (!viewport.current || event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = {
      start: event.clientY,
      scroll: viewport.current.scrollTop,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current || event.buttons !== 1) return;
    const distance = drag.current.start - event.clientY;
    if (!dragged.current && Math.abs(distance) < 4) return;
    const el = viewport.current;
    if (!el) return;
    if (!dragged.current) {
      dragged.current = true;
      el.dataset.dragging = "true";
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    el.scrollTop = drag.current.scroll + distance;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    drag.current = null;
    const el = viewport.current;
    if (!el || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    const offset = el.scrollTop;
    delete el.dataset.dragging;
    select(Math.round(offset / step.current));
  }

  return { viewport, track, position, index, reduced, setKeyboardFocus, select,
    onScroll, onPointerDown, onPointerMove, endDrag, dragged };
}
