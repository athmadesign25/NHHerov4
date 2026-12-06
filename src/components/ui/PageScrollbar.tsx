"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import type Lenis from "lenis";
import styles from "./PageScrollbar.module.css";

const SCROLL_IDLE_MS = 180;

export default function PageScrollbar() {
  const rail = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const grabOffset = useRef<number | null>(null);

  useEffect(() => {
    const track = rail.current;
    const handle = thumb.current;
    if (!track || !handle) return;

    const root = document.documentElement;
    let idleTimer: number | undefined;
    const update = () => {
      const height = track.clientHeight;
      const range = root.scrollHeight - root.clientHeight;
      if (!height || range <= 0) {
        track.removeAttribute("data-scrolling");
        return false;
      }
      const progress = Math.max(0, Math.min(1, window.scrollY / range)) * 100;
      handle.style.height = `${height * root.clientHeight / root.scrollHeight}px`;
      // Opposing percentages account for the actual (including minimum) thumb height.
      handle.style.top = `${progress}%`;
      handle.style.transform = `translateY(-${progress}%)`;
      return true;
    };
    const onScroll = () => {
      if (!update()) return;
      track.setAttribute("data-scrolling", "");
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        if (grabOffset.current === null) track.removeAttribute("data-scrolling");
      }, SCROLL_IDLE_MS);
    };

    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    resize.observe(track);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      resize.disconnect();
      window.clearTimeout(idleTimer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const dragTo = (event: PointerEvent<HTMLDivElement>) => {
    if (grabOffset.current === null || !thumb.current) return;
    const travel = event.currentTarget.clientHeight - thumb.current.offsetHeight;
    if (travel <= 0) return;
    const fraction = Math.max(0, Math.min(1, (event.clientY - grabOffset.current) / travel));
    const root = document.documentElement;
    const target = fraction * (root.scrollHeight - root.clientHeight);
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    if (lenis) lenis.scrollTo(target, { immediate: true });
    else window.scrollTo({ top: target, behavior: "instant" });
  };
  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !event.isPrimary || !thumb.current) return;
    event.preventDefault();
    const box = thumb.current.getBoundingClientRect();
    grabOffset.current = event.target === thumb.current ? event.clientY - box.top : box.height / 2;
    event.currentTarget.setPointerCapture(event.pointerId);
    if (event.target !== thumb.current) dragTo(event);
  };
  const endDrag = () => {
    grabOffset.current = null;
    rail.current?.removeAttribute("data-scrolling");
  };

  return <div ref={rail} className={styles.rail} aria-hidden="true"
    onPointerDown={startDrag} onPointerMove={dragTo} onLostPointerCapture={endDrag}>
    <div ref={thumb} className={styles.thumb} />
  </div>;
}
