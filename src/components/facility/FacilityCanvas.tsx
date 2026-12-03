"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { useLibraryHeroBlendShrink } from "@/features/hospital-directory/lib/useHeroShrink";
import FacilityHero, { type FacilityHeroProps } from "./FacilityHero";
import styles from "./FacilityProfile.module.css";

export default function FacilityCanvas({ hero, children }: { hero: FacilityHeroProps; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const { pageBgColor, pageMotionStyle, heroMotionStyle, progress } = useLibraryHeroBlendShrink();
  const accreditation = useMotionValue(0);

  useEffect(() => {
    const page = frame.current;
    const awards = page?.querySelector("#honours");
    if (!page || !awards) return;

    // Match the blog bento's 72% to 28% viewport crossing at both boundaries.
    const update = () => {
      const { top, bottom } = awards.getBoundingClientRect();
      const height = window.innerHeight;
      const enter = (height * .72 - top) / (height * .44);
      const leave = (bottom - height * .28) / (height * .44);
      accreditation.set(Math.max(0, Math.min(1, enter, leave)));
    };
    const observer = new ResizeObserver(update);
    observer.observe(page);
    observer.observe(awards);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [accreditation]);

  const background = useTransform(() =>
    `color-mix(in srgb, ${pageBgColor.get()}, var(--navy-900) ${accreditation.get() * 100}%)`
  );
  const scheme = useTransform([progress, accreditation], ([fold, award]: number[]) =>
    fold < .34 || award > .54 ? "dark" : "light"
  );

  return <motion.div ref={frame} className={styles.page} style={{
    ...pageMotionStyle, backgroundColor: background, color: "var(--facility-ink)", colorScheme: scheme,
  }}>
    <FacilityHero {...hero} motionStyle={heroMotionStyle} />
    {children}
  </motion.div>;
}
