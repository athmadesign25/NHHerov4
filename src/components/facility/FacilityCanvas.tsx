"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useHeroShrink } from "@/lib/useHeroShrink";
import FacilityHero, { type FacilityHeroProps } from "./FacilityHero";
import styles from "./FacilityProfile.module.css";

const HERO_AUTO_ADVANCE_MS = 5500;

export default function FacilityCanvas({ hero, children }: { hero: FacilityHeroProps; children: ReactNode }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const { containerRef: heroShrinkRef, wrapperStyle: heroWrapperStyle, heroMotionStyle, pageMotionStyle } =
    useHeroShrink("detail");
  const inView = useInView(heroShrinkRef);
  const reduced = useReducedMotion();

  const count = hero.gallery.length;
  const safeIndex = count ? photoIndex % count : 0;

  useEffect(() => {
    if (reduced || !inView || isPaused || isFocused || count < 2) return;
    const timer = window.setTimeout(() => {
      setPhotoIndex((prev) => (prev + 1) % count);
    }, HERO_AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [safeIndex, inView, isPaused, isFocused, reduced, count]);

  return (
    <motion.div
      className={styles.page}
      style={pageMotionStyle}
    >
      <div
        ref={heroShrinkRef}
        data-nav-theme="light"
        style={heroWrapperStyle}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={(e) => {
          if (e.target.matches(":focus-visible")) setIsFocused(true);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setIsFocused(false);
        }}
      >
        <FacilityHero
          {...hero}
          index={safeIndex}
          onSelect={setPhotoIndex}
          motionStyle={heroMotionStyle}
        />
      </div>
      {children}
    </motion.div>
  );
}
