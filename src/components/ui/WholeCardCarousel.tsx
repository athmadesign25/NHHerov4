"use client";

import { Children, useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import reference from "./AdvanceTestsCarousel.module.css";
import styles from "./WholeCardCarousel.module.css";

const queries = ["(max-width: 768px)", "(max-width: 1024px)"];
function subscribe(change: () => void) {
  const media = queries.map(query => window.matchMedia(query));
  media.forEach(item => item.addEventListener("change", change));
  return () => media.forEach(item => item.removeEventListener("change", change));
}
const snapshot = () => window.matchMedia(queries[0]).matches ? 1 : window.matchMedia(queries[1]).matches ? 2 : 3;

/** The specialty mobile pattern: native swipe, next-card preview and compact dots. */
function MobileCardRail({ children, label, labelledBy, staticMotion }: { children: ReactNode; label: string; labelledBy?: string; staticMotion: boolean }) {
  const items = Children.toArray(children);
  const rail = useRef<HTMLUListElement>(null);
  const reduced = useReducedMotion() || staticMotion;
  const [active, setActive] = useState(0);
  const id = useId();
  const sync = useCallback(() => {
    const node = rail.current;
    const first = node?.firstElementChild as HTMLElement | null;
    if (!node || !first) return;
    const step = first.offsetWidth + (parseFloat(getComputedStyle(node).columnGap) || 0);
    const max = node.scrollWidth - node.clientWidth;
    const atEnd = max > 1 && node.scrollLeft >= max - 1;
    setActive(atEnd ? items.length - 1 : Math.min(items.length - 1, Math.max(0, Math.round(node.scrollLeft / step))));
  }, [items.length]);
  useEffect(() => {
    const node = rail.current;
    if (!node) return;
    const observer = new ResizeObserver(sync);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    sync();
    return () => observer.disconnect();
  }, [sync]);
  const goTo = (index: number) => {
    const node = rail.current;
    const first = node?.firstElementChild as HTMLElement | null;
    if (!node || !first) return;
    const step = first.offsetWidth + (parseFloat(getComputedStyle(node).columnGap) || 0);
    node.scrollTo({ left: index * step, behavior: reduced ? "instant" : "smooth" });
  };
  if (!items.length) return null;
  return <div className={styles.carousel} role="region" aria-label={label} aria-roledescription="carousel">
    <ul ref={rail} id={id} className={styles.mobileRail} aria-labelledby={labelledBy} aria-label={labelledBy ? undefined : label}
      tabIndex={items.length > 1 ? 0 : undefined} data-lenis-prevent-horizontal onScroll={sync}
      onKeyDown={event => {
        if (event.target !== event.currentTarget) return;
        const next = event.key === "ArrowRight" ? Math.min(items.length - 1, active + 1) : event.key === "ArrowLeft" ? Math.max(0, active - 1) : event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : null;
        if (next !== null) { event.preventDefault(); goTo(next); }
      }}
      onFocusCapture={event => {
        const node = rail.current;
        const slide = (event.target as HTMLElement).closest("li");
        if (!node || !slide) return;
        const index = Array.from(node.children).indexOf(slide);
        if (index >= 0) goTo(index);
      }}>
      {items.map((item, index) => <li key={index} className={styles.mobileSlide}>{item}</li>)}
    </ul>
    {items.length > 1 && <div className={styles.pagination} aria-label={`${label} positions`}>
      {items.map((_, position) => <button type="button" key={position} aria-label={`Go to ${label.toLowerCase()} ${position + 1}`} aria-controls={id} aria-current={active === position ? "true" : undefined} onClick={() => goTo(position)}><span /></button>)}
    </div>}
    <span className={styles.srOnly} role="status" aria-live="polite">{active + 1} of {items.length}</span>
  </div>;
}

/** Shared emergency rail: whole desktop cards and native specialty-style mobile swipe. */
export default function WholeCardCarousel({ children, label, labelledBy, staticMotion = false }: {
  children: ReactNode; label: string; labelledBy?: string; staticMotion?: boolean;
}) {
  const items = Children.toArray(children);
  const columns = useSyncExternalStore(subscribe, snapshot, () => 3);
  const reduced = useReducedMotion() || staticMotion;
  const [{ index, direction }, setPosition] = useState({ index: 0, direction: 1 });
  const touch = useRef<{ x: number; y: number } | null>(null);
  const id = useId();
  const active = items.length ? index % items.length : 0;
  const visible = Math.min(columns, items.length);
  const move = (next: number, towards: number) => setPosition({ index: (next + items.length) % items.length, direction: towards });
  if (columns === 1) return <MobileCardRail label={label} labelledBy={labelledBy} staticMotion={staticMotion}>{children}</MobileCardRail>;
  if (!items.length) return null;
  return <div className={styles.carousel} role="region" aria-label={label} aria-roledescription="carousel">
    <div className={styles.viewport}>
      <ul id={id} className={`${styles.grid} ${items.length === 1 ? styles.single : items.length === 2 ? styles.double : ""}`}
        aria-labelledby={labelledBy} aria-label={labelledBy ? undefined : label} tabIndex={items.length > visible ? 0 : undefined}
        onKeyDown={event => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); move(active + (event.key === "ArrowRight" ? 1 : -1), event.key === "ArrowRight" ? 1 : -1); }
          if (event.key === "Home" || event.key === "End") { event.preventDefault(); move(event.key === "Home" ? 0 : items.length - 1, 1); }
        }}
        onTouchStart={event => { const point = event.touches[0]; touch.current = { x: point.clientX, y: point.clientY }; }}
        onTouchEnd={event => {
          const point = event.changedTouches[0]; const start = touch.current; touch.current = null;
          if (!start || items.length <= visible) return;
          const delta = point.clientX - start.x;
          if (Math.abs(delta) > 40 && Math.abs(delta) > Math.abs(point.clientY - start.y)) move(active + (delta < 0 ? 1 : -1), delta < 0 ? 1 : -1);
        }}>
        {Array.from({ length: visible }, (_, slot) => <li key={slot} className={styles.slot}>
          <AnimatePresence initial={false} mode="popLayout" custom={direction}>
            <motion.div key={(active + slot) % items.length} custom={direction} className={styles.card}
              variants={{ enter: towards => ({ opacity: 0, x: reduced ? 0 : towards * 24, filter: reduced ? "blur(0px)" : "blur(8px)" }), exit: towards => ({ opacity: 0, x: reduced ? 0 : towards * -24, filter: reduced ? "blur(0px)" : "blur(8px)" }) }}
              initial="enter" animate={{ opacity: 1, x: 0, filter: "blur(0px)" }} exit="exit"
              transition={{ duration: reduced ? 0 : duration.slower, ease: ease.spring }}>
              {items[(active + slot) % items.length]}
            </motion.div>
          </AnimatePresence>
        </li>)}
      </ul>
      {items.length > visible && <>
        <button className={`${reference.arrowBtn} ${reference.arrowBtnLight} ${styles.arrow} ${styles.previous}`} type="button" aria-label={`Previous ${label.toLowerCase()}`} aria-controls={id} onClick={() => move(active - 1, -1)}><ChevronLeft size={22} strokeWidth={2} aria-hidden="true" /></button>
        <button className={`${reference.arrowBtn} ${reference.arrowBtnLight} ${styles.arrow} ${styles.next}`} type="button" aria-label={`Next ${label.toLowerCase()}`} aria-controls={id} onClick={() => move(active + 1, 1)}><ChevronRight size={22} strokeWidth={2} aria-hidden="true" /></button>
      </>}
    </div>
    {items.length > visible && <div className={styles.pagination} aria-label={`${label} positions`}>
      {items.map((_, position) => <button type="button" key={position} aria-label={`Go to ${label.toLowerCase()} ${position + 1}`} aria-controls={id} aria-current={active === position ? "true" : undefined} onClick={() => move(position, position >= active ? 1 : -1)}><span /></button>)}
    </div>}
    <span className={styles.srOnly} role="status" aria-live="polite">{active + 1} of {items.length}</span>
  </div>;
}
