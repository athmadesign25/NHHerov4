"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import useMouseDragScroll from "@/components/ui/useMouseDragScroll";
import { duration, ease } from "@/lib/motion";
import { useCarouselPeekHint } from "@/lib/useCarouselPeekHint";
import styles from "./HorizontalMediaRail.module.css";

interface HorizontalMediaRailProps {
  id: string;
  labelledBy: string;
  itemLabel: string;
  heading: ReactNode;
  children: ReactNode;
  variant?: "default" | "gallery" | "circles" | "featured";
}

/** Native swipe scrolling, with drag and keyboard alternatives. Never remaps vertical wheel input. */
export default function HorizontalMediaRail({ id, labelledBy, itemLabel, heading, children, variant = "default" }: HorizontalMediaRailProps) {
  const items = Children.toArray(children);
  const rail = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [edges, setEdges] = useState({ overflow: false, previous: false, next: false });
  const itemKey = items.map((item, index) => typeof item === "object" && "key" in item ? item.key : index).join("|");
  const featured = variant === "featured";
  const inactiveRail = useRef<HTMLDivElement>(null);
  useCarouselPeekHint(featured ? rail : inactiveRail, itemKey);
  const [pagination, setPagination] = useState({ count: 0, active: 0 });
  const stops = useRef<number[]>([]);
  useMouseDragScroll(rail, itemKey);

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const updatePosition = () => {
      const max = element.scrollWidth - element.clientWidth;
      const next = { overflow: max > 1, previous: max > 1 && element.scrollLeft > 1, next: max > 1 && element.scrollLeft < max - 1 };
      setEdges(current => current.overflow === next.overflow && current.previous === next.previous && current.next === next.next ? current : next);
      if (featured) {
        const left = element.scrollLeft;
        const active = stops.current.reduce((best, stop, i, all) =>
          Math.abs(stop - left) < Math.abs(all[best] - left) ? i : best, 0);
        setPagination(current => current.active === active && current.count === stops.current.length
          ? current : { active, count: stops.current.length });
      }
    };
    const measure = () => {
      if (featured) {
        const max = element.scrollWidth - element.clientWidth;
        const first = element.firstElementChild;
        const start = first?.getBoundingClientRect().left ?? 0;
        stops.current = [...new Set(Array.from(element.children, card =>
          Math.min(max, Math.round(card.getBoundingClientRect().left - start))
        ))];
      }
      updatePosition();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const item of element.children) observer.observe(item);
    element.addEventListener("scroll", updatePosition, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", updatePosition);
    };
  }, [itemKey, featured]);

  function goTo(index: number) {
    rail.current?.scrollTo({ left: stops.current[index], behavior: reducedMotion ? "instant" : "smooth" });
  }

  function scroll(direction: number) {
    const element = rail.current;
    if (featured && stops.current.length) {
      goTo(Math.max(0, Math.min(stops.current.length - 1, pagination.active + direction)));
      return;
    }
    const first = element?.firstElementChild;
    if (!element || !first) return;
    const step = first.getBoundingClientRect().width + (parseFloat(getComputedStyle(element).columnGap) || 0);
    const visible = Math.max(1, Math.floor((element.clientWidth + 1) / step));
    element.scrollBy({ left: direction * step * visible, behavior: reducedMotion ? "auto" : "smooth" });
  }

  const controls = edges.overflow && <div className={styles.controls}>
        <button type="button" aria-label={`Previous ${itemLabel}`} aria-controls={id} disabled={!edges.previous} onClick={() => scroll(-1)}><ChevronLeft aria-hidden="true" /></button>
        <button type="button" aria-label={`Next ${itemLabel}`} aria-controls={id} disabled={!edges.next} onClick={() => scroll(1)}><ChevronRight aria-hidden="true" /></button>
      </div>;

  return <div className={`${styles.root} ${featured ? styles.featured : variant === "gallery" ? styles.gallery : variant === "circles" ? styles.circles : ""}`}>
    <header className={styles.header}>
      <div className={styles.heading}>{heading}</div>
      {!featured && controls}
    </header>
    <div ref={rail} id={id} className={styles.rail} role="list" aria-labelledby={labelledBy}
      tabIndex={edges.overflow ? 0 : undefined} data-overflow={edges.overflow || undefined}
      data-fade-start={edges.previous || undefined} data-fade-end={edges.next || undefined} data-lenis-prevent-horizontal
      onKeyDown={event => {
        if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault(); scroll(event.key === "ArrowLeft" ? -1 : 1);
        } else if (event.key === "Home" || event.key === "End") {
          event.preventDefault();
          event.currentTarget.scrollTo({ left: event.key === "Home" ? 0 : event.currentTarget.scrollWidth, behavior: reducedMotion ? "auto" : "smooth" });
        }
      }}
      onFocusCapture={event => {
        const element = rail.current;
        const card = (event.target as HTMLElement).closest<HTMLElement>("[data-media-rail-item]");
        if (!element || !card) return;
        const bounds = element.getBoundingClientRect();
        const item = card.getBoundingClientRect();
        const computed = getComputedStyle(element);
        const padding = parseFloat(computed.paddingLeft) || 0;
        const fade = parseFloat(computed.getPropertyValue("--rail-fade-width")) || 0;
        const startInset = padding + (edges.previous ? fade : 0);
        const endInset = padding + (edges.next ? fade : 0);
        const delta = item.left < bounds.left + startInset ? item.left - bounds.left - startInset
          : item.right > bounds.right - endInset ? item.right - bounds.right + endInset : 0;
        if (delta) element.scrollBy({ left: delta, behavior: reducedMotion ? "auto" : "smooth" });
      }}>
      {Children.map(children, (child, index) => <div role="listitem" className={styles.item} data-media-rail-item>
        {featured ? <motion.div initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: reducedMotion ? 0 : duration.slowest, ease: ease.spring, delay: reducedMotion ? 0 : Math.min(index, 2) * duration.instant }}>
          {child}
        </motion.div> : child}
      </div>)}
    </div>
    {featured && controls}
    {featured && edges.overflow && <div className={styles.dots} role="group" aria-label={`${itemLabel} pagination`}>
      {Array.from({ length: pagination.count }, (_, index) => <button key={index} type="button"
        aria-label={`Show ${itemLabel}, position ${index + 1} of ${pagination.count}`}
        aria-current={pagination.active === index ? "true" : undefined} aria-controls={id} onClick={() => goTo(index)} />)}
    </div>}
  </div>;
}
