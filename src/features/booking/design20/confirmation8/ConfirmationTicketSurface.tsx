"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./AppointmentConfirmation8.module.css";

/** One stroked outline follows the side notches and scalloped receipt edge. */
export default function ConfirmationTicketSurface() {
  const svg = useRef<SVGSVGElement>(null);
  const id = useId();
  const [shape, setShape] = useState({ width: 0, height: 0, tear: 0, path: "" });
  useEffect(() => {
    const element = svg.current;
    const ticket = element?.parentElement;
    const band = ticket?.querySelector<HTMLElement>("[data-confirmation-tear]");
    if (!element || !ticket || !band) return;
    const measure = () => {
      const rect = ticket.getBoundingClientRect();
      const css = getComputedStyle(element);
      const inset = parseFloat(css.getPropertyValue("--ticket-line")) / 2;
      const radius = parseFloat(css.getPropertyValue("--ticket-radius"));
      const notch = parseFloat(css.getPropertyValue("--ticket-notch"));
      const wave = parseFloat(css.getPropertyValue("--ticket-wave"));
      const right = rect.width - inset;
      const bottom = rect.height - notch - inset;
      const tear = band.getBoundingClientRect().top - rect.top;
      const count = Math.max(1, Math.round((right - inset - radius * 2) / wave));
      const step = (right - inset - radius * 2) / count;
      const scallops = Array.from({ length: count }, () => `q ${-step / 4} ${notch} ${-step / 2} 0 q ${-step / 4} ${-notch} ${-step / 2} 0`).join(" ");
      const path = `M ${inset + radius} ${inset} H ${right - radius} Q ${right} ${inset} ${right} ${inset + radius}
        V ${tear - notch} A ${notch} ${notch} 0 0 0 ${right} ${tear + notch}
        V ${bottom - radius} Q ${right} ${bottom} ${right - radius} ${bottom} ${scallops}
        Q ${inset} ${bottom} ${inset} ${bottom - radius}
        V ${tear + notch} A ${notch} ${notch} 0 0 0 ${inset} ${tear - notch}
        V ${inset + radius} Q ${inset} ${inset} ${inset + radius} ${inset} Z`;
      band.style.clipPath = `url("#${id}-band-clip")`;
      setShape(previous => previous.path === path ? previous : { width: rect.width, height: rect.height, tear, path });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(ticket); observer.observe(band);
    return () => { observer.disconnect(); band.style.removeProperty("clip-path"); };
  }, [id]);
  return <svg ref={svg} className={styles.surface} aria-hidden focusable="false" viewBox={shape.width ? `0 0 ${shape.width} ${shape.height}` : undefined}>
    <defs>
      <linearGradient id={`${id}-download`} x2="100%" y2="35%">
        <stop className={styles.downloadStart} />
        <stop offset="55%" className={styles.downloadHighlight} />
        <stop offset="100%" className={styles.downloadEnd} />
      </linearGradient>
      <clipPath id={`${id}-band-clip`} clipPathUnits="userSpaceOnUse"><path d={shape.path} transform={`translate(0 ${-shape.tear})`} /></clipPath>
      <clipPath id={`${id}-clip`}><path d={shape.path} /></clipPath>
    </defs>
    {shape.path && <><path d={shape.path} className={styles.paperFill} /><rect x="0" y={shape.tear} width={shape.width} height={shape.height - shape.tear} fill={`url(#${id}-download)`} clipPath={`url(#${id}-clip)`} /><path d={shape.path} className={styles.outline} vectorEffect="non-scaling-stroke" /></>}
  </svg>;
}
