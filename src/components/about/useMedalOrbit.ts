"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { duration } from "@/lib/motion";

const readingTime = 8500;
const exchangeTime = duration.slowest * 1600;

export function useMedalOrbit(count: number, art: RefObject<HTMLDivElement | null>, visible: boolean, reduced: boolean) {
  const [medals, setMedals] = useState(() => Array.from({ length: count }, (_, i) => ({
    home: Math.max(1, i), turns: i === 0 ? 1 : 0,
  })));
  const model = useRef(medals);
  const index = medals.findIndex(medal => medal.turns % 2 === 1);
  const pending = useRef<number | null>(null);
  const exchanging = useRef(false);
  const [paused, setPaused] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [background, setBackground] = useState(false);
  const running = visible && !reduced && !paused && !keyboard && !background;

  const select = useCallback((next: number) => {
    if (exchanging.current && !reduced) {
      pending.current = next;
      return;
    }
    const previous = model.current;
    if (previous[next].turns % 2) return;
    // Both coins trace opposite halves of one circle around their shared midpoint.
    const changed = previous.map((medal, i) => i === next || medal.turns % 2
      ? { home: previous[next].home, turns: medal.turns + 1 } : medal);
    exchanging.current = !reduced;
    model.current = changed;
    setMedals(changed);
  }, [reduced]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      exchanging.current = false;
      const next = pending.current;
      pending.current = null;
      if (next !== null) select(next);
    }, reduced ? 0 : exchangeTime);
    return () => window.clearTimeout(timer);
  }, [index, reduced, select]);

  useEffect(() => {
    const update = () => setBackground(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => select((index + 1) % count), readingTime);
    return () => window.clearTimeout(timer);
  }, [count, index, running, select]);

  useEffect(() => {
    const el = art.current;
    if (!el) return;
    let sum = 0;
    let lastEvent = 0;
    let consumed = false;
    let direction = 0;
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
      const now = performance.now();
      const step = Math.sign(event.deltaY);
      if (now - lastEvent > 190 || direction !== step) {
        consumed = false;
        sum = 0;
      }
      lastEvent = now;
      direction = step;
      const current = model.current.findIndex(medal => medal.turns % 2 === 1);
      const next = current + step;
      if (!consumed && (next < 0 || next >= count)) return;
      event.preventDefault();
      if (consumed) return;
      sum += Math.abs(event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      if (sum >= 32) {
        consumed = true;
        select(next);
      }
    }
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [art, count, select]);

  return { medals, index, select, running, paused, setPaused, setKeyboard };
}
