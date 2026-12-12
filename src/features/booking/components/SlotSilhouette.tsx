"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { duration, ease } from "@/lib/motion";

export type DoctorShape = "3" | "3b" | "3c";

// Cubic segments run from the left shoulder to the right shoulder in all three
// profiles, so each control point has a counterpart during a live morph.
// X is a fraction of the dialog width; Y is a fraction of the raised edge.
const shoulders = {
  "3": { start: .20, curves: [
    [.23, 1, .245, 0, .28, 0],
    [.38, 0, .42, 0, .50, 0],
    [.58, 0, .62, 0, .72, 0],
    [.755, 0, .77, 1, .80, 1],
  ] },
  "3b": { start: .13, curves: [
    [.23, 1, .27, .04, .40, .01],
    [.44, .01, .47, 0, .50, 0],
    [.53, 0, .56, .01, .60, .01],
    [.73, .04, .77, 1, .87, 1],
  ] },
  "3c": { start: .17, curves: [
    [.23, 1, .23, 0, .30, 0],
    [.36, 0, .39, 0, .43, 0],
    [.58, 0, .64, .25, .72, .64],
    [.78, .92, .83, 1, .90, 1],
  ] },
} as const;

function outline(shape: DoctorShape, width: number, height: number, rise: number, radius: number) {
  const { start, curves } = shoulders[shape];
  const crown = curves.map(([x1, y1, x2, y2, x, y]) =>
    `C ${x1 * width} ${y1 * rise} ${x2 * width} ${y2 * rise} ${x * width} ${y * rise}`).join(" ");
  return `M 0 ${rise + radius} Q 0 ${rise} ${radius} ${rise}
    H ${start * width} ${crown} H ${width - radius}
    Q ${width} ${rise} ${width} ${rise + radius} V ${height - radius}
    Q ${width} ${height} ${width - radius} ${height} H ${radius}
    Q 0 ${height} 0 ${height - radius} Z`;
}

export default function SlotSilhouette({ shape }: { shape: DoctorShape }) {
  const id = useId();
  const ref = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0, rise: 0, radius: 0 });
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const shell = ref.current?.closest<HTMLElement>("[data-slot-morph-stage], [data-d20-booking-card]");
    if (!shell) return;
    const measure = () => {
      const tokens = getComputedStyle(shell);
      setSize({ width: shell.offsetWidth, height: shell.offsetHeight,
        rise: parseFloat(tokens.getPropertyValue("--space-40")), radius: parseFloat(tokens.getPropertyValue("--space-20")) });
    };
    measure();
    shell.style.setProperty("--slot-silhouette", `url("#${CSS.escape(id)}")`);
    shell.style.setProperty("--slot-edge-mask", `url("#${CSS.escape(id)}-edge")`);
    const observer = new ResizeObserver(measure);
    observer.observe(shell);
    return () => {
      observer.disconnect();
      shell.style.removeProperty("--slot-silhouette");
      shell.style.removeProperty("--slot-edge-mask");
    };
  }, [id]);
  const d = outline(shape, size.width, size.height, size.rise, size.radius);
  return <svg ref={ref} width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
    <defs>
      {size.width > 0 && <motion.path id={`${id}-outline`} initial={false} animate={{ d }} transition={{ duration: reduced ? 0 : duration.slower, ease: ease.standard }} />}
      <clipPath id={id} clipPathUnits="userSpaceOnUse"><use href={`#${id}-outline`} /></clipPath>
      <mask id={`${id}-edge`} maskUnits="userSpaceOnUse" x="0" y="0" width={size.width} height={size.height}>
        <use href={`#${id}-outline`} fill="none" stroke="white" strokeWidth="2" />
      </mask>
    </defs>
  </svg>;
}
