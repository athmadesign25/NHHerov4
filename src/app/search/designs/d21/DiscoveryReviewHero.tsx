"use client";

import Image from "next/image";
import { motion, useReducedMotion, type MotionStyle } from "framer-motion";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { duration, ease } from "@/lib/motion";
import styles from "./DiscoveryReviewHero.module.css";

interface Props {
  heading: string;
  summary: string;
  style?: MotionStyle;
}

export default function DiscoveryReviewHero({ heading, summary, style }: Props) {
  const reducedMotion = useReducedMotion();
  return <motion.header className={styles.hero} style={style} data-nav-theme="dark">
    <motion.div className={styles.background} aria-hidden="true"
      initial={reducedMotion ? false : { opacity: 0, scale: 1.02 }}
      animate={{ opacity: 1, scale: 1 }} transition={{ duration: duration.slowest, ease: ease.out }}>
      <Image src="/doctor_patient.png" alt="" fill priority sizes="100vw" className={styles.image} />
      <div className={styles.glass} />
      <div className={styles.scrim} />
      <div className={styles.edge} />
      <div className={styles.bottom} />
    </motion.div>
    <div className={styles.content}>
      <Breadcrumbs theme="dark" items={[{ label: "Home", href: "/" }, { label: "Find a doctor" }]} />
      <div className={styles.title}>
        <h1 id="d3-results-title" tabIndex={-1}>{heading}</h1>
        <div className={styles.sweep} aria-hidden="true">
          <TextSweepEffect key={heading} words={[heading]} sweepMs={1200} delayMs={80}
            active={!reducedMotion} finalColor="var(--white)" />
        </div>
      </div>
      <p className={styles.summary}>{summary}</p>
    </div>
  </motion.header>;
}
