"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./BenefitTicketSurface.module.css";

/** One continuous fill and outline: the notches are transparent, never painted circles. */
export default function BenefitTicketSurface() {
  const svg = useRef<SVGSVGElement>(null);
  const id = useId();
  const [geometry, setGeometry] = useState({ width: 0, height: 0, path: "", glowX: 0, glowY: 0, glowRadius: 0 });

  useEffect(() => {
    const element = svg.current;
    const card = element?.parentElement;
    if (!element || !card) return;
    const divider = card.querySelector<HTMLElement>("[data-benefit-tear]");
    const artwork = card.querySelector<HTMLElement>("[data-benefit-artwork]");
    if (!artwork) return;
    const measure = () => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const css = getComputedStyle(element);
      const inset = parseFloat(css.getPropertyValue("--space-2")) / 2;
      const radius = parseFloat(css.getPropertyValue("--ticket-radius"));
      const notch = parseFloat(css.getPropertyValue("--ticket-notch"));
      const icon = artwork.getBoundingClientRect();
      const glowX = icon.left - rect.left + icon.width / 2;
      const glowY = icon.top - rect.top + icon.height / 2;
      const glowRadius = parseFloat(css.getPropertyValue("--space-64"));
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
      setGeometry(previous => previous.path === path && previous.glowX === glowX && previous.glowY === glowY && previous.glowRadius === glowRadius
        ? previous : { width: rect.width, height: rect.height, path, glowX, glowY, glowRadius });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(card);
    observer.observe(artwork);
    if (divider) observer.observe(divider);
    return () => observer.disconnect();
  }, []);

  return <svg ref={svg} className={styles.surface} aria-hidden="true" focusable="false" viewBox={geometry.width ? `0 0 ${geometry.width} ${geometry.height}` : undefined} data-benefit-ticket-surface>
    <defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={geometry.glowX} cy={geometry.glowY} r={geometry.glowRadius}>
      <stop offset="0" className={styles.start} />
      <stop offset="0.55" className={styles.middle} />
      <stop offset="1" className={styles.end} />
    </radialGradient></defs>
    {geometry.path && <path d={geometry.path} fill={`url(#${id})`} className={styles.outline} vectorEffect="non-scaling-stroke" />}
  </svg>;
}
