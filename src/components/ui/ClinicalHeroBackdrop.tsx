"use client";

import { useClinicalScrim } from "./ClinicalScrimPreview";
import Image from "next/image";
import ResponsiveHeroPhoto from "./ResponsiveHeroPhoto";
import CrossfadePhoto from "./CrossfadePhoto";
import { motion } from "framer-motion";
import { useSyncExternalStore } from "react";
import { duration, ease } from "@/lib/motion";
import styles from "./ClinicalHeroBackdrop.module.css";

const motionPreference = "(prefers-reduced-motion: reduce)";
function subscribeToMotionPreference(update: () => void) {
  const media = window.matchMedia(motionPreference);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
const reducedMotionOnClient = () => window.matchMedia(motionPreference).matches;
// Match the initial server/client media tree before reading the browser preference.
const staticMediaOnServer = () => true;

interface Props {
  src: string;
  mobileSrc?: string;
  slides?: readonly string[];
  activeIndex?: number;
  alt?: string;
  priority?: boolean;
  sizes?: string;
  rightFocal?: boolean;
  imagePosition?: string;
  bottomOnlyMobile?: boolean;
  warmPhoto?: boolean;
  videoSrc?: string;
  renderMedia?: (className: string) => React.ReactNode;
  showMedia?: boolean;
}

/** Shared photography, text scrim and fold transition for library heroes. */
export default function ClinicalHeroBackdrop({
  src,
  mobileSrc,
  slides,
  activeIndex = 0,
  alt = "",
  priority = true,
  sizes = "100vw",
  rightFocal = true,
  imagePosition,
  warmPhoto,
  videoSrc,
  renderMedia,
  showMedia = true,
}: Props) {
  const reduceMotion = useSyncExternalStore(subscribeToMotionPreference, reducedMotionOnClient, staticMediaOnServer);
  const version = useClinicalScrim();
  if (!showMedia) return null;
  const multiSlides = slides && slides.length > 1 ? slides : null;
  const activeSlide = multiSlides ? multiSlides[activeIndex % multiSlides.length] ?? src : src;
  return (
    <div data-clinical-scrim={version} data-warm-photo={(warmPhoto ?? activeSlide.startsWith("/images/clinical-library/nh-palette/warm/")) || undefined} className={`${styles.heroBg} ${version === "v1" ? styles.daylight : styles.speciality} ${rightFocal ? styles.rightFocal : ""}`}>
      <motion.div className={styles.heroBgMotion} initial={reduceMotion ? false : { scale: 1.02 }}
        animate={{ scale: 1 }} transition={{ duration: duration.slowest, ease: ease.spring }}>
        {renderMedia ? renderMedia(styles.heroBgImage) : videoSrc && !reduceMotion ? (
          <video src={videoSrc} poster={src} autoPlay loop muted playsInline aria-hidden="true" className={styles.heroBgImage} style={imagePosition ? { objectPosition: imagePosition } : undefined} />
        ) : multiSlides ? (
          <CrossfadePhoto src={activeSlide} mobileSrc={mobileSrc} alt={alt} prioritySrc={priority ? multiSlides[0] : undefined}
            sizes={sizes} className={styles.heroBgImage} style={imagePosition ? { objectPosition: imagePosition } : undefined} />
        ) : mobileSrc ? (
          <ResponsiveHeroPhoto src={src} mobileSrc={mobileSrc} alt={alt} priority={priority} sizes={sizes} className={styles.heroBgImage} style={imagePosition ? { objectPosition: imagePosition } : undefined} />
        ) : (
          <Image src={src} alt={alt} fill priority={priority} sizes={sizes} quality={85} className={styles.heroBgImage} style={imagePosition ? { objectPosition: imagePosition } : undefined} />
        )}
        <div className={styles.heroGlass} aria-hidden="true" />
        <div className={styles.heroLeftScrim} aria-hidden="true" />
        <div className={styles.heroEdges} aria-hidden="true" />
      </motion.div>
      <div className={styles.heroBottomOverlay} aria-hidden="true" />
    </div>
  );
}
