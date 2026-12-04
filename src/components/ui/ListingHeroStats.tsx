"use client";

import React from "react";
import { motion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import type { HeroParameter as ListingHeroStat } from "./HeroParameters";
import RollingNumber from "./RollingNumber";
import styles from "./ListingHeroSection.module.css";

export type { HeroParameter as ListingHeroStat } from "./HeroParameters";

export default function ListingHeroStats({ stats, compact = false }: { stats: ListingHeroStat[]; compact?: boolean }) {
  function metric(stat: ListingHeroStat, index: number, animate = false) {
    const value = `${stat.value}${stat.suffix || ""}`;
    return <div key={stat.label} className={styles.metricItem}>
      <div className={styles.metricContent}>
        <div className={styles.metricValue}>
          {animate ? <RollingNumber value={value} delay={duration.fast + index * .08} duration={1.2} /> : <span>{value}</span>}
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
    transition={{ duration: duration.slow, delay: .8, ease: ease.spring }}>
    <div data-hero-stats={compact ? "compact" : ""} className={styles.statsGrid}>
      {stats.map((stat, index) => metric(stat, index, true))}
    </div>
    <div className={styles.mobileTickerContainer}>
      <div className={styles.mobileTickerTrack}>
        {[0, 1].map(copy => <div key={copy} data-hero-stats className={styles.mobileTickerGroup} aria-hidden={copy === 1 || undefined}>
          {stats.map((stat, index) => metric(stat, index))}
        </div>)}
      </div>
    </div>
  </motion.div>;
}
