"use client";

import React, { useRef } from "react";
import { motion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import type { HeroParameter as ListingHeroStat } from "./HeroParameters";
import RollingNumber from "./RollingNumber";
import { useSwipeTicker } from "@/lib/useSwipeTicker";
import styles from "./ListingHeroSection.module.css";

export type { HeroParameter as ListingHeroStat } from "./HeroParameters";

/** Mobile ticker speed in px per second, close to the old 28s loop. */
const TICKER_PX_PER_SECOND = 24;

export default function ListingHeroStats({ stats, compact = false }: { stats: ListingHeroStat[]; compact?: boolean }) {
  const tickerRef = useRef<HTMLDivElement>(null);
  // Phones: the ticker can be swiped to any stat; it rolls on its own until touched.
  useSwipeTicker(tickerRef, { query: "(max-width: 900px)", speed: TICKER_PX_PER_SECOND, enabled: stats.length > 1, contentKey: stats });
  function metric(stat: ListingHeroStat, index: number, animate = false) {
    const value = `${stat.value}${stat.suffix || ""}`;
    return <div key={stat.label} className={styles.metricItem}>
      <div className={styles.metricContent}>
        <div className={styles.metricValue}>
          {animate ? <RollingNumber value={value} delay={.1 + index * .08} duration={1.2} /> : <span>{value}</span>}
        </div>
        <div className={styles.metricLabel}>
          {stat.label.split("\n").map((line, i) => <React.Fragment key={i}>
            {i > 0 && <><br className={styles.metricBreak} /><span className={styles.metricSpace}> </span></>}
            {line}
          </React.Fragment>)}
        </div>
      </div>
    </div>;
  }

  return <motion.div className={styles.statsContainer} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
    transition={{ duration: duration.slow, delay: .15, ease: ease.spring }}>
    <div data-hero-stats={compact ? "compact" : ""} className={styles.statsGrid}>
      {stats.map((stat, index) => metric(stat, index, true))}
    </div>
    <div className={styles.mobileTickerContainer} ref={tickerRef}>
      <div className={styles.mobileTickerTrack}>
        {[0, 1].map(copy => <div key={copy} data-hero-stats className={styles.mobileTickerGroup} aria-hidden={copy === 1 || undefined}>
          {stats.map((stat, index) => metric(stat, index))}
        </div>)}
      </div>
    </div>
  </motion.div>;
}
