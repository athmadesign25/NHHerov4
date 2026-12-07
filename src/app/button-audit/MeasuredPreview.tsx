"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./ButtonAudit.module.css";

export interface Spec {
  height: string;
  radius: string;
  padding: string;
  type: string;
  fill: string;
  ink: string;
  border: string;
  shadow: string;
}

/** Geometry must match for a merge. Colour differences become a variant prop. */
export const GEOMETRY: (keyof Spec)[] = ["height", "radius", "padding", "type"];
const KEYS: (keyof Spec)[] = ["height", "radius", "padding", "type", "fill", "ink", "border", "shadow"];

const CONTROL = "button, a, summary, [role='tab']";

// Shared names win over aliases that resolve to the same colour (e.g. --color-heading-wipe).
const PREFERRED = [
  "--color-primary", "--color-primary-dark", "--color-text-inverse", "--color-text", "--color-text-secondary",
  "--color-border", "--color-surface", "--color-bg-alt", "--color-bg", "--color-primary-light",
  "--red-emergency", "--red-emergency-dark", "--red-500", "--red-600", "--navy-900", "--black",
];
let tokenMap: Map<string, string> | null = null;

function rank(name: string) {
  const preferred = PREFERRED.indexOf(name);
  if (preferred >= 0) return preferred;
  return (name.startsWith("--color-") ? 100 : 200) + name.length;
}

/** Resolve every colour custom property on :root once, so measured colours read as token names. */
function colourTokens() {
  if (tokenMap) return tokenMap;
  const map = new Map<string, string>();
  const names = new Set<string>();
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try { rules = sheet.cssRules; } catch { continue; }
    for (const rule of Array.from(rules)) {
      if (!(rule instanceof CSSStyleRule) || !rule.selectorText.includes(":root")) continue;
      for (const prop of Array.from(rule.style)) if (prop.startsWith("--") && !prop.endsWith("-rgb")) names.add(prop);
    }
  }
  const probe = document.createElement("span");
  document.body.appendChild(probe);
  for (const name of names) {
    probe.style.color = "";
    probe.style.color = `var(${name})`;
    const value = normalise(getComputedStyle(probe).color);
    const current = map.get(value);
    if (value && (!current || rank(name) < rank(current))) map.set(value, name);
  }
  probe.remove();
  tokenMap = map;
  return map;
}

/** color-mix() computes to color(srgb r g b / a); express everything as rgb()/rgba(). */
function normalise(value: string) {
  const mixed = value.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/);
  if (mixed) {
    const [r, g, b] = mixed.slice(1, 4).map(channel => Math.round(parseFloat(channel) * 255));
    return mixed[4] && mixed[4] !== "1" ? `rgba(${r}, ${g}, ${b}, ${+parseFloat(mixed[4]).toFixed(2)})` : `rgb(${r}, ${g}, ${b})`;
  }
  return value;
}

function colour(raw: string) {
  const value = normalise(raw);
  if (!value || value === "rgba(0, 0, 0, 0)" || value === "transparent") return "none";
  return colourTokens().get(value) ?? value.replace(/\s+/g, "");
}

function textColour(element: Element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.textContent?.trim() && node.parentElement) return getComputedStyle(node.parentElement).color;
  }
  return getComputedStyle(element).color;
}

function measure(element: Element): Spec {
  const style = getComputedStyle(element);
  const box = element.getBoundingClientRect();
  const radius = parseFloat(style.borderTopLeftRadius);
  const borderWidth = parseFloat(style.borderTopWidth);
  const borderColour = colour(style.borderTopColor);
  return {
    height: `${Math.round(box.height)}`,
    radius: radius >= Math.min(box.height, box.width) / 2 ? "pill" : `${Math.round(radius)}`,
    padding: `${Math.round(parseFloat(style.paddingTop))}/${Math.round(parseFloat(style.paddingRight))}`,
    type: `${Math.round(parseFloat(style.fontSize))}/${style.fontWeight}`,
    fill: `${colour(style.backgroundColor)}${style.backgroundImage !== "none" ? " + film" : ""}`,
    ink: colour(textColour(element)),
    border: borderWidth > 0 && style.borderTopStyle !== "none" && borderColour !== "none" ? borderColour : "none",
    shadow: style.boxShadow === "none" ? "none" : "yes",
  };
}

/**
 * Renders a sample surface and, once mounted, reads the computed style of its first control.
 * With `compare`, values that differ from the anchor are flagged: geometry in red, colour as a variant.
 */
export default function MeasuredPreview({
  surface,
  children,
  compare,
  onMeasure,
}: {
  surface: string;
  children: ReactNode;
  compare?: Spec | null;
  onMeasure?: (spec: Spec) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [spec, setSpec] = useState<Spec | null>(null);

  useEffect(() => {
    let frame = 0;
    let live = true;
    document.fonts.ready.then(() => {
      frame = requestAnimationFrame(() => {
        const control = ref.current?.querySelector(CONTROL);
        if (!live || !control) return;
        const measured = measure(control);
        setSpec(measured);
        onMeasure?.(measured);
      });
    });
    return () => { live = false; cancelAnimationFrame(frame); };
    // Measure once per mount; the callback identity is not a reason to re-measure.
  }, []);

  return <>
    <div ref={ref} className={styles.preview} data-surface={surface}>{children}</div>
    <dl className={styles.spec} data-spec={spec ? JSON.stringify(spec) : undefined} aria-label="Measured specification">
      {spec ? KEYS.map(key => {
        const differs = compare && compare[key] !== spec[key];
        return <div key={key}>
          <dt>{key}</dt>
          <dd data-diff={differs ? (GEOMETRY.includes(key) ? "geometry" : "variant") : undefined}>{spec[key]}</dd>
        </div>;
      }) : <div><dt>measuring</dt><dd>…</dd></div>}
    </dl>
  </>;
}
