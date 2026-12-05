"use client";

import controls from "@/components/ui/ListingControls.module.css";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import styles from "./FacilityMedia.module.css";

interface Props<T> {
  stories: T[];
  renderCard: (story: T, featured: boolean) => ReactNode;
  playerOpen: boolean;
}

const motionPreference = "(prefers-reduced-motion: reduce)";
function subscribeToMotionPreference(notify: () => void) {
  const preference = window.matchMedia(motionPreference);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
}

export default function FacilityMediaShowcase<T extends { href: string }>({ stories, renderCard, playerOpen }: Props<T>) {
  const stage = useRef<HTMLDivElement>(null);
  const visible = useInView(stage, { amount: .3 });
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference,
    () => window.matchMedia(motionPreference).matches, () => true);
  const [active, setActive] = useState(0);
  const [tabVisible, setTabVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const count = stories.length;

  const running = visible && tabVisible && !reducedMotion && !focused && !playerOpen;

  useEffect(() => {
    const update = () => setTabVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  return <>
    <div className={styles.edition} ref={stage} data-count={count}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => setFocused(event.currentTarget.contains(event.relatedTarget))}>
      {stories.map((story, index) => (
        <motion.div key={story.href} className={styles.tile} data-slot={(index - active + count) % count}
          layout layoutDependency={active}
          transition={{ layout: { duration: reducedMotion ? 0 : duration.slowest, ease: ease.standard } }}>
          {renderCard(story, active === index)}
        </motion.div>
      ))}
    </div>
    {count > 1 && <div className={styles.pagination} role="group" aria-label="Featured stories" data-running={running}>
      {stories.map((story, index) => <button type="button" key={story.href} onClick={() => setActive(index)}
        aria-label={`Show featured story ${index + 1} of ${count}`} aria-current={active === index || undefined}>
        <span className={styles.marker} aria-hidden="true">
          {active === index && <span className={styles.fill} onAnimationEnd={() => {
            if (!reducedMotion) setActive((index + 1) % count);
          }} />}
        </span>
      </button>)}
    </div>}
    <Link className={controls.moreLink} href="/news-media" aria-label="View all news and media">View all</Link>
  </>;
}
