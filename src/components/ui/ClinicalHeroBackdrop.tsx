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
  imagePosition?: string;
  bottomOnlyMobile?: boolean;
  videoSrc?: string;
  renderMedia?: (className: string) => React.ReactNode;
  showMedia?: boolean;
}

/** Shared photography, text scrim and fold transition for library heroes. */
export default function ClinicalHeroBackdrop({
  src,
  alt = "",
  priority = true,
  rightFocal = true,
  imagePosition,
  videoSrc,
  renderMedia,
  showMedia = true,
}: Props) {
  const reduceMotion = useReducedMotion();
  if (!showMedia) return null;
  return (
    <div data-clinical-scrim="v5" data-warm-photo={src.startsWith("/images/clinical-library/nh-palette/warm/") || undefined} className={`${styles.heroBg} ${styles.speciality} ${rightFocal ? styles.rightFocal : ""}`}>
      <motion.div className={styles.heroBgMotion} initial={reduceMotion ? false : { scale: 1.02 }}
        animate={{ scale: 1 }} transition={{ duration: duration.slowest, ease: ease.spring }}>
        {renderMedia ? renderMedia(styles.heroBgImage) : videoSrc && !reduceMotion ? (
          <video src={videoSrc} poster={src} autoPlay loop muted playsInline aria-hidden="true" className={styles.heroBgImage} style={imagePosition ? { objectPosition: imagePosition } : undefined} />
        ) : (
          <Image src={src} alt={alt} fill priority={priority} sizes="100vw" className={styles.heroBgImage} style={imagePosition ? { objectPosition: imagePosition } : undefined} />
        )}
        <div className={styles.heroGlass} aria-hidden="true" />
        <div className={styles.heroLeftScrim} aria-hidden="true" />
        <div className={styles.heroEdges} aria-hidden="true" />
      </motion.div>
      <div className={styles.heroBottomOverlay} aria-hidden="true" />
    </div>
  );
}
