"use client";

import { useLayoutEffect, useId, useRef, useState } from "react";
import styles from "./BenefitTicketSurface.module.css";

/** One continuous fill and outline: the notches are transparent, never painted circles. */
export default function BenefitTicketSurface() {
  const svg = useRef<SVGSVGElement>(null);
  const id = useId();
  const [geometry, setGeometry] = useState({ width: 0, height: 0, path: "" });

  useLayoutEffect(() => {
    const element = svg.current;
    const card = element?.parentElement;
    if (!element || !card) return;
    const divider = card.querySelector<HTMLElement>("[data-benefit-tear]");
    const measure = () => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const css = getComputedStyle(element);
      const inset = parseFloat(css.getPropertyValue("--space-2")) / 2;
      const radius = parseFloat(css.getPropertyValue("--ticket-radius"));
      const notch = parseFloat(css.getPropertyValue("--ticket-notch"));
      const right = rect.width - inset;
      const bottom = rect.height - inset;
      const tear = divider ? divider.getBoundingClientRect().top - rect.top : rect.height / 2;
      const y = Math.max(radius + notch + inset, Math.min(bottom - radius - notch, tear));
      const path = `M ${inset + radius} ${inset}
        H ${right - radius} Q ${right} ${inset} ${right} ${inset + radius}
        V ${y - notch} A ${notch} ${notch} 0 0 0 ${right} ${y + notch}
        V ${bottom - radius} Q ${right} ${bottom} ${right - radius} ${bottom}
        H ${inset + radius} Q ${inset} ${bottom} ${inset} ${bottom - radius}
        V ${y + notch} A ${notch} ${notch} 0 0 0 ${inset} ${y - notch}
        V ${inset + radius} Q ${inset} ${inset} ${inset + radius} ${inset} Z`;
      setGeometry(previous => previous.path === path
        ? previous : { width: rect.width, height: rect.height, path });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(card);
    if (divider) observer.observe(divider);
    return () => observer.disconnect();
  }, []);

  return <svg ref={svg} className={styles.surface} aria-hidden="true" focusable="false" viewBox={geometry.width ? `0 0 ${geometry.width} ${geometry.height}` : undefined} data-benefit-ticket-surface>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
        <stop className={styles.gradientInk} offset="0" stopOpacity="0.08" />
        <stop className={styles.gradientInk} offset="0.55" stopOpacity="0.03" />
        <stop className={styles.gradientInk} offset="1" stopOpacity="0" />
      </linearGradient>
    </defs>
    {geometry.path && <>
      <path d={geometry.path} className={styles.outline} data-paper vectorEffect="non-scaling-stroke" />
      <path d={geometry.path} className={styles.gradient} fill={`url(#${id})`} />
    </>}
  </svg>;
}
