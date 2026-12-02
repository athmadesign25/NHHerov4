"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import styles from "./ClinicalHeroBackdrop.module.css";

interface Props {
  src: string;
  alt?: string;
  priority?: boolean;
  rightFocal?: boolean;
  /** On mobile, keep the scrim at the bottom only (text sits at the foot of the hero). */
  bottomOnlyMobile?: boolean;
  videoSrc?: string;
  renderMedia?: (className: string) => React.ReactNode;
}

/** Shared photography, text scrim and fold transition for library heroes. */
export default function ClinicalHeroBackdrop({ src, alt = "", priority = true, rightFocal = true, bottomOnlyMobile = false, videoSrc, renderMedia }: Props) {
  const reduceMotion = useReducedMotion();
  return (
    <div data-clinical-scrim="v2" className={`${styles.heroBg} ${styles.speciality} ${rightFocal ? styles.rightFocal : ""} ${bottomOnlyMobile ? styles.bottomOnlyMobile : ""}`}>
      <motion.div className={styles.heroBgMotion} initial={reduceMotion ? false : { scale: 1.02 }}
        animate={{ scale: 1 }} transition={{ duration: duration.slowest, ease: ease.spring }}>
        {renderMedia ? renderMedia(styles.heroBgImage) : videoSrc && !reduceMotion ? (
          <video src={videoSrc} poster={src} autoPlay loop muted playsInline aria-hidden="true" className={styles.heroBgImage} />
        ) : (
          <Image src={src} alt={alt} fill priority={priority} sizes="100vw" className={styles.heroBgImage} />
        )}
        <div className={styles.heroGlass} aria-hidden="true" />
        <div className={styles.heroLeftScrim} aria-hidden="true" />
        <div className={styles.heroEdges} aria-hidden="true" />
      </motion.div>
      <div className={styles.heroBottomOverlay} aria-hidden="true" />
    </div>
  );
}
