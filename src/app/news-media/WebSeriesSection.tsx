"use client";

import { useState, type RefObject } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { easeInOut, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import WebSeriesPlayer from "./WebSeriesPlayer";
import { webSeries } from "./webSeries";
import styles from "./WebSeries.module.css";

export default function WebSeriesSection({ ref }: { ref: RefObject<HTMLElement | null> }) {
  const [playing, setPlaying] = useState<number | null>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 14%"] });
  const posterInset = useTransform(scrollYProgress, [0, 1], [1, 0], { ease: easeInOut });
  return (
    <section ref={ref} id="web-series" aria-label="Web series" className={styles.section} data-nav-theme="dark">
      <motion.div className={styles.feature} style={{ ["--poster-inset" as string]: posterInset }}>
        <div className={styles.artwork}>
          <Image src={webSeries.artwork} alt="" fill sizes="(max-width: 768px) 160vh, 100vw" className={styles.keyArt} />
          <div className={styles.shade} />
        </div>
        <div className={styles.container}>
          <div className={styles.intro}>
            <h2 className={styles.title}>
              {reducedMotion ? webSeries.title : <TextSweepEffect words={[webSeries.title]} sweepMs={1400} finalColor="#FFFFFF" />}
            </h2>
            <p className={styles.meta}>Narayana Health <span aria-hidden>·</span> Web series</p>
            <p className={styles.description}>{webSeries.description}</p>
            <button type="button" className={styles.watch} onClick={() => setPlaying(0)} aria-haspopup="dialog">
              <Play size={18} fill="currentColor" aria-hidden /> Watch preview
            </button>
          </div>
        </div>
      </motion.div>
      <div className={`${styles.container} ${styles.previews}`}>
        <h3 className={styles.railTitle}>Series previews</h3>
        <ul className={styles.rail} data-lenis-prevent-horizontal>
          {webSeries.previews.map((preview, index) => (
            <li key={preview.src}>
              <button type="button" className={styles.card} onClick={() => setPlaying(index)}
                aria-haspopup="dialog" aria-label={`Play preview ${index + 1}, ${preview.title}`}>
                <span className={styles.thumb}>
                  <Image src={preview.poster} alt="" fill sizes="(max-width: 640px) 76vw, (max-width: 1440px) 30vw, 430px" />
                  <span className={styles.runtime}>{preview.duration}</span>
                </span>
                <span className={styles.caption}><Play size={16} aria-hidden />{preview.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {playing !== null && <WebSeriesPlayer index={playing} onSelect={setPlaying} onClose={() => setPlaying(null)} />}
    </section>
  );
}
