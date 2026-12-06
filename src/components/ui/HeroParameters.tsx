"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import RollingNumber from "./RollingNumber";
import styles from "./HeroParameters.module.css";

export interface HeroParameter {
  value: string | number;
  suffix?: string;
  label: string;
  /** Shorter label shown on mobile only. */
  shortLabel?: string;
}

export interface HeroMilestone {
  title: string;
  description: string;
  compactTitle: string;
  compactDescription: string;
}

const desktopMotion = "(min-width: 769px) and (prefers-reduced-motion: no-preference)";

function subscribeToMotion(update: () => void) {
  const media = window.matchMedia(desktopMotion);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

const canRollNumbers = () => window.matchMedia(desktopMotion).matches;
const staticOnServer = () => false;

/** Mobile ticker speed: the same on every page. The loop time follows the row width so short rows do not crawl and long rows do not race. */
const TICKER_PX_PER_SECOND = 24;

export default function HeroParameters({ items, animated = true, trailing }: { items: readonly HeroParameter[]; animated?: boolean; trailing?: HeroMilestone }) {
  const animateNumbers = useSyncExternalStore(subscribeToMotion, canRollNumbers, staticOnServer);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const group = track?.firstElementChild as HTMLElement | null;
    if (!track || !group) return;
    const setDuration = () => {
      const width = group.getBoundingClientRect().width;
      if (width) track.style.setProperty("--roll-duration", `${(width / TICKER_PX_PER_SECOND).toFixed(1)}s`);
    };
    setDuration();
    const observer = new ResizeObserver(setDuration);
    observer.observe(group);
    return () => observer.disconnect();
  }, [items, trailing]);
  if (!items.length) return null;

  function group(copy: boolean) {
    return (
      <dl className={styles.group} aria-hidden={copy || undefined}>
        {items.map(({ label, shortLabel, value, suffix }) => {
          const formatted = String(value) + (suffix ?? "");
          return (
            <div className={styles.item} key={label}>
              <dt className={styles.label}>
                {shortLabel ? <><span className={styles.labelFull}>{label}</span><span className={styles.labelShort}>{shortLabel}</span></> : label}
              </dt>
              <dd className={styles.value}>
                {animated && animateNumbers && !copy
                  ? formatted.split(/(\s+)/).map((word, index) => /\d/.test(word)
                      ? <RollingNumber key={index} value={word} />
                      : word)
                  : formatted}
              </dd>
            </div>
          );
        })}
        {trailing && (
          <div className={`${styles.item} ${styles.trailing}`}>
            <dt><span className={styles.fullMilestone}>{trailing.title}</span><span className={styles.compactMilestone}>{trailing.compactTitle}</span></dt>
            <dd><span className={styles.fullMilestone}>{trailing.description}</span><span className={styles.compactMilestone}>{trailing.compactDescription}</span></dd>
          </div>
        )}
      </dl>
    );
  }

  return (
    <div className={styles.parameters} data-hero-parameters data-hero-stats data-static={!animated || undefined}>
      <div className={styles.track} ref={trackRef}>
        {group(false)}
        {animated && items.length > 1 && group(true)}
      </div>
    </div>
  );
}
