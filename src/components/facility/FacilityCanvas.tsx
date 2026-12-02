"use client";

import { type ReactNode } from "react";
import { motion, useTransform } from "framer-motion";
import { useLibraryHeroBlendShrink } from "@/features/hospital-directory/lib/useHeroShrink";
import FacilityHero, { type FacilityHeroProps } from "./FacilityHero";
import styles from "./FacilityProfile.module.css";

export default function FacilityCanvas({ hero, children }: { hero: FacilityHeroProps; children: ReactNode }) {
  const { pageMotionStyle, heroMotionStyle, progress } = useLibraryHeroBlendShrink();
  const scheme = useTransform(progress, fold => fold < .34 ? "dark" : "light");

  return <motion.div className={styles.page} style={{
    ...pageMotionStyle, color: "var(--facility-ink)", colorScheme: scheme,
  }}>
    <FacilityHero {...hero} motionStyle={heroMotionStyle} />
    {children}
  </motion.div>;
}
