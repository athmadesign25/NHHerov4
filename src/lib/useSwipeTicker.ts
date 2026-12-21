"use client";

import { useEffect, type RefObject } from "react";

/** After the reader lets go, the ticker waits this long before it rolls again. */
const RESUME_MS = 2500;

interface Options {
  /** Media query in which the row is a swipeable ticker. Outside it the hook does nothing. */
  query: string;
  /** Auto-roll speed in px per second. */
  speed: number;
  enabled?: boolean;
  /** Changes when the content changes, so the hook measures again. */
  contentKey?: unknown;
}

/**
 * Turns a looping marquee into a swipeable one.
 *
 * Expects `viewport` to be a horizontally scrollable element (overflow-x: auto) whose first child is
 * a track holding two identical groups. The second group is the loop copy. The viewport rolls by
 * itself until the reader touches it; a finger drag then scrolls natively (with momentum), and the
 * row rolls on again after a pause. The copy keeps the loop seamless in both directions.
 */
export function useSwipeTicker(viewportRef: RefObject<HTMLElement | null>, { query, speed, enabled = true, contentKey }: Options) {
  useEffect(() => {
    const viewport = viewportRef.current;
    const track = viewport?.firstElementChild as HTMLElement | null;
    const first = track?.children[0] as HTMLElement | undefined;
    const copy = track?.children[1] as HTMLElement | undefined;
    if (!enabled || !viewport || !first) return;
    const mobile = window.matchMedia(query);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let position = 0;
    let resumeAt = 0;
    let touching = false;
    // scrollLeft as we last set it ourselves: a scroll event that matches it came from the ticker, not a finger.
    let lastSet = -1;

    const loops = () => Boolean(copy && copy.offsetWidth > 0);
    const width = () => first!.getBoundingClientRect().width;
    const pause = () => { resumeAt = performance.now() + RESUME_MS; };

    function onScroll() {
      const at = viewport!.scrollLeft;
      const fromTicker = Math.abs(at - lastSet) < 1.5;
      if (!fromTicker) pause();
      const w = width();
      if (!loops() || !w) return;
      if (at >= w) viewport!.scrollLeft = at - w;
      else if (at < 2 && !fromTicker) viewport!.scrollLeft = at + w;
      position = viewport!.scrollLeft;
      lastSet = -1;
    }
    const onTouchStart = () => { touching = true; };
    const onTouchEnd = () => { touching = false; pause(); };

    function tick(now: number) {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      if (!touching && now >= resumeAt && loops()) {
        position = (position + speed * dt) % (width() || 1);
        viewport!.scrollLeft = position;
        lastSet = viewport!.scrollLeft;
      } else {
        position = viewport!.scrollLeft;
      }
      frame = requestAnimationFrame(tick);
    }

    function start() {
      cancelAnimationFrame(frame);
      viewport!.removeEventListener("scroll", onScroll);
      if (!mobile.matches) return;
      // Sit on the second copy so the reader can also swipe back from the first item.
      if (loops()) viewport!.scrollLeft = width();
      position = viewport!.scrollLeft;
      viewport!.addEventListener("scroll", onScroll, { passive: true });
      if (reduced.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    start();
    viewport.addEventListener("touchstart", onTouchStart, { passive: true });
    viewport.addEventListener("touchend", onTouchEnd, { passive: true });
    viewport.addEventListener("touchcancel", onTouchEnd, { passive: true });
    viewport.addEventListener("pointerdown", pause, { passive: true });
    mobile.addEventListener("change", start);
    reduced.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("scroll", onScroll);
      viewport.removeEventListener("touchstart", onTouchStart);
      viewport.removeEventListener("touchend", onTouchEnd);
      viewport.removeEventListener("touchcancel", onTouchEnd);
      viewport.removeEventListener("pointerdown", pause);
      mobile.removeEventListener("change", start);
      reduced.removeEventListener("change", start);
    };
  }, [viewportRef, query, speed, enabled, contentKey]);
}
