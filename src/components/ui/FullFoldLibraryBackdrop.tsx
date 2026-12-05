"use client";

import { useLayoutEffect, useRef } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import styles from "./FullFoldLibraryBackdrop.module.css";

export interface FullFoldLibraryBackdropProps {
  src: string;
  mobileSrc?: string;
  slides?: readonly string[];
  activeIndex?: number;
  warmPhoto?: boolean;
  alt?: string;
  rightFocal?: boolean;
  priority?: boolean;
  sizes?: string;
  heroId?: string;
  heroSelector?: string;
  belowHeroId?: string;
  heroGapDesktop?: number;
  heroGapMobile?: number;
  frameMediaToHero?: boolean;
}

/**
 * Shared two-layer V5 full-fold backdrop for library pages.
 * Renders a full-bleed atmospheric backdrop at rest that dissolves into a
 * smoothly shrinking, rounded hero card box above the directory band on scroll.
 */
export default function FullFoldLibraryBackdrop({
  src,
  mobileSrc,
  slides,
  activeIndex,
  warmPhoto,
  alt = "",
  rightFocal = true,
  priority = true,
  sizes,
  heroId,
  heroSelector,
  belowHeroId,
  heroGapDesktop = 16,
  heroGapMobile = 12,
  frameMediaToHero = false,
}: FullFoldLibraryBackdropProps) {
  const {
    progress,
    heroScale,
    heroRadius,
    heroShadow,
    isFullFoldStage,
  } = useLibraryHeroBlendShrink();

  const bleedRef = useRef<HTMLDivElement>(null);
  const fullHeightMv = useMotionValue(980);
  const heroHeightMv = useMotionValue<number | string>(frameMediaToHero ? "var(--full-fold-hero-height, 100svh)" : 560);
  const heroTopMv = useMotionValue(0);

  // Synchronized GPU opacity handoff: no 1-frame snap on rapid mobile scroll
  const bleedOpacity = useTransform(progress, [0, 0.14, 0.56], [1, 0.72, 0]);
  const cardOpacity = useTransform(progress, [0, 0.04, 0.24], [0, 0.38, 1]);

  useLayoutEffect(() => {
    if (!isFullFoldStage || typeof window === "undefined") return;

    const findHeroEl = () => {
      if (heroId) return document.getElementById(heroId);
      if (heroSelector) return document.querySelector<HTMLElement>(heroSelector);
      return null;
    };

    const measure = () => {
      const heroEl = findHeroEl();
      if (!heroEl) return;

      const parentEl = bleedRef.current?.offsetParent as HTMLElement | null;
      const parentRect = parentEl?.getBoundingClientRect();
      const heroRect = heroEl.getBoundingClientRect();
      const topOffset = parentRect
        ? Math.max(0, Math.round(heroRect.top - parentRect.top))
        : 0;

      const isMobile = window.innerWidth <= 768;
      const gap = isMobile ? heroGapMobile : heroGapDesktop;
      const belowEl = belowHeroId ? document.getElementById(belowHeroId) : null;

      let heroH = Math.max(340, Math.round(heroEl.offsetHeight));
      if (belowEl && !frameMediaToHero) {
        const belowDistance = Math.round(belowEl.getBoundingClientRect().top - heroRect.top - gap);
        if (belowDistance >= 320) {
          heroH = belowDistance;
        }
      }

      const fullH = Math.max(
        Math.round(window.innerHeight * 1.06),
        topOffset + heroH + (isMobile ? 240 : 340)
      );

      heroTopMv.set(topOffset);
      heroHeightMv.set(heroH);
      fullHeightMv.set(fullH);
    };

    measure();

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    const heroEl = findHeroEl();
    const belowEl = belowHeroId ? document.getElementById(belowHeroId) : null;
    if (ro) {
      if (heroEl) ro.observe(heroEl);
      if (belowEl) ro.observe(belowEl);
    }

    window.addEventListener("resize", measure, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [
    isFullFoldStage,
    heroId,
    heroSelector,
    belowHeroId,
    heroGapDesktop,
    heroGapMobile,
    frameMediaToHero,
    fullHeightMv,
    heroHeightMv,
    heroTopMv,
  ]);

  if (!isFullFoldStage) return null;

  return (
    <>
      <motion.div
        ref={bleedRef}
        className={styles.foldBleed}
        aria-hidden="true"
        style={{ height: fullHeightMv, opacity: bleedOpacity }}
      >
        <motion.div className={styles.sharedCanvas} data-hero-frame={frameMediaToHero || undefined} style={{ height: frameMediaToHero ? heroHeightMv : "100%" }}>
          <ClinicalHeroBackdrop
            src={src}
            mobileSrc={mobileSrc}
            slides={slides}
            activeIndex={activeIndex}
            warmPhoto={warmPhoto}
            alt={alt}
            priority={priority}
            sizes={sizes}
            rightFocal={rightFocal}
          />
        </motion.div>
      </motion.div>

      <motion.div
        className={styles.heroCardBox}
        aria-hidden="true"
        style={{
          top: heroTopMv,
          height: heroHeightMv,
          scale: heroScale,
          borderRadius: heroRadius,
          boxShadow: heroShadow,
          opacity: cardOpacity,
          ["--v4-edges-opacity" as string]: 0,
        }}
      >
        <motion.div className={styles.sharedCanvas} style={{ height: frameMediaToHero ? heroHeightMv : fullHeightMv }}>
          <ClinicalHeroBackdrop
            src={src}
            mobileSrc={mobileSrc}
            slides={slides}
            activeIndex={activeIndex}
            warmPhoto={warmPhoto}
            alt=""
            priority={false}
            sizes={sizes}
            rightFocal={rightFocal}
          />
        </motion.div>
        <div className={styles.heroCardFootShade} />
      </motion.div>
    </>
  );
}
