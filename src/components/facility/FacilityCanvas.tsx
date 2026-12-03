"use client";

import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import FullFoldLibraryBackdrop from "@/components/ui/FullFoldLibraryBackdrop";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import FacilityHero, { type FacilityHeroProps } from "./FacilityHero";
import styles from "./FacilityProfile.module.css";

export default function FacilityCanvas({ hero, children }: { hero: FacilityHeroProps; children: ReactNode }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const { pageMotionStyle, heroMotionStyle, isFullFoldStage } = useLibraryHeroBlendShrink();
  const safeIndex = hero.gallery.length ? photoIndex % hero.gallery.length : 0;
  const activeSrc = hero.gallery[safeIndex] ?? "";

  return (
    <motion.div
      className={styles.page}
      style={{
        ...pageMotionStyle,
        color: "var(--facility-ink)",
      }}
    >
      <FullFoldLibraryBackdrop
        src={activeSrc}
        alt={`${hero.name}, photograph ${safeIndex + 1}`}
        heroId="facility-hero"
        belowHeroId="overview"
        heroGapDesktop={12}
        heroGapMobile={10}
        rightFocal={false}
      />
      <div style={{ position: "relative", overflowX: "clip" }}>
        <FacilityHero
          {...hero}
          index={safeIndex}
          onSelect={setPhotoIndex}
          showBackdropMedia={!isFullFoldStage}
          motionStyle={heroMotionStyle}
        />
      </div>
      {children}
    </motion.div>
  );
}
