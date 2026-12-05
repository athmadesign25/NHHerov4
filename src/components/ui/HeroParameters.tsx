"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import RollingNumber from "./RollingNumber";
import styles from "./HeroParameters.module.css";

export interface HeroParameter {
  value: string | number;
  suffix?: string;
  label: string;
}

const desktopMotion = "(min-width: 769px) and (prefers-reduced-motion: no-preference)";

function subscribeToMotion(update: () => void) {
  const media = window.matchMedia(desktopMotion);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

const canRollNumbers = () => window.matchMedia(desktopMotion).matches;
const staticOnServer = () => false;

export default function HeroParameters({ items, animated = true, trailing }: { items: readonly HeroParameter[]; animated?: boolean; trailing?: ReactNode }) {
  const animateNumbers = useSyncExternalStore(subscribeToMotion, canRollNumbers, staticOnServer);
  if (!items.length) return null;

  function group(copy: boolean) {
    return (
      <dl className={styles.group} aria-hidden={copy || undefined}>
        {items.map(({ label, value, suffix }) => {
          const formatted = String(value) + (suffix ?? "");
          return (
            <div className={styles.item} key={label}>
              <dt className={styles.label}>{label}</dt>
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
        {trailing && <div className={`${styles.item} ${styles.trailing}`}>{trailing}</div>}
      </dl>
    );
  }

  return (
    <div className={styles.parameters} data-hero-parameters data-hero-stats data-static={!animated || undefined}>
      <div className={styles.track}>
        {group(false)}
        {animated && items.length > 1 && group(true)}
      </div>
    </div>
  );
}
