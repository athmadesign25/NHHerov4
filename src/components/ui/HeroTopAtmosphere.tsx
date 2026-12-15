"use client";

import { useLayoutEffect, useRef } from "react";
import styles from "./HeroTopAtmosphere.module.css";

const FADE_DISTANCE = 120;

/** The full-width glow follows the hero's return to the fold. */
export default function HeroTopAtmosphere({ suppressed }: { suppressed: boolean }) {
  const layerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    let lastStrength = -1;
    function syncGlow() {
      const progress = Math.max(0, Math.min(1, 1 - window.scrollY / FADE_DISTANCE));
      // Ease both ends without starting a timed transition after scrolling stops.
      const strength = progress * progress * (3 - 2 * progress);
      if (strength === lastStrength) return;
      lastStrength = strength;
      layer?.style.setProperty("--hero-top-strength", String(strength));
    }

    syncGlow();
    window.addEventListener("scroll", syncGlow, { passive: true });
    return () => window.removeEventListener("scroll", syncGlow);
  }, []);

  return <div ref={layerRef} className={styles.atmosphere} data-hero-top-atmosphere data-suppressed={suppressed || undefined} aria-hidden="true">
    <span className={styles.blur} />
    <span className={styles.blur} />
    <span className={styles.blur} />
    <span className={styles.edge} data-nav-white-edge />
  </div>;
}
