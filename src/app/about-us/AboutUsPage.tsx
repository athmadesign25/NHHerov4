"use client";

import controls from "@/components/ui/ListingControls.module.css";

import { useLayoutEffect, useRef } from "react";
import HeroParameters from "@/components/ui/HeroParameters";
import { useAboutReducedMotion } from "@/components/about/useAboutReducedMotion";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import AboutHeroFilm from "@/components/about/AboutHeroFilm";
import { motion, useMotionValue, useTransform, type MotionStyle } from "framer-motion";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import AboutTimelineSection from "@/components/about/AboutTimelineSection";
import AboutOverviewCarousel from "@/components/about/AboutOverviewCarousel";
import AboutHonoursSection from "@/components/about/AboutHonoursSection";
import BlogCtaBanner from "@/features/clinical-library/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import { duration, ease } from "@/lib/motion";
import { ABOUT_HERO_STATS } from "@/data/aboutUsData";
import styles from "./AboutUs.module.css";

export default function AboutUsPage() {
  const {
    pageMotionStyle,
    heroMotionStyle,
    progress,
    heroScale,
    heroRadius,
    heroShadow,
    isFullFoldStage,
  } = useLibraryHeroBlendShrink();
  const reduced = useAboutReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const fullHeightMv = useMotionValue(980);
  const heroHeightMv = useMotionValue(680);

  useLayoutEffect(() => {
    if (!isFullFoldStage || typeof window === "undefined") return;
    const syncHeights = () => {
      const heroEl = heroRef.current;
      if (!heroEl) return;
      const h = Math.max(360, Math.round(heroEl.offsetHeight));
      const fullH = Math.max(Math.round(window.innerHeight * 1.06), h + (window.innerWidth <= 768 ? 180 : 280));
      heroHeightMv.set(h);
      fullHeightMv.set(fullH);
    };
    syncHeights();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncHeights) : null;
    if (ro && heroRef.current) ro.observe(heroRef.current);
    window.addEventListener("resize", syncHeights, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", syncHeights);
    };
  }, [isFullFoldStage, fullHeightMv, heroHeightMv]);

  const v5StageHeight = useTransform([progress, fullHeightMv, heroHeightMv], ([p, f, h]) => {
    const t = Math.max(0, Math.min(1, Number(p) / 0.42));
    return Number(f) + (Number(h) - Number(f)) * t;
  });
  const maskMidStop = useTransform(progress, [0, 0.42], ["54%", "100%"]);
  const maskTailAlpha = useTransform(progress, [0, 0.42], [0, 1]);
  const footShadeOpacity = useTransform(progress, [0.08, 0.42], [0, 1]);
  const v5EdgesOpacity = useTransform(progress, [0, 0.28], [1, 0]);

  const daylight = useTransform(progress, value =>
    Math.max(0, Math.min(1, (value - 0.22) / 0.56))
  );
  const paper = useTransform(daylight, value => `${value * 100}%`);
  const ink = useTransform(daylight, value => value > 0.45 ? "var(--navy-900)" : "var(--white)");

  return (
    <motion.div className={styles.pageContainer} data-version="v5" style={{
      ...pageMotionStyle,
      "--about-paper": paper,
      "--about-ink": ink,
      "--about-daylight": daylight,
    } as MotionStyle}>
      {isFullFoldStage && (
        <motion.div
          className={styles.v5VideoStage}
          aria-hidden="true"
          style={{
            height: v5StageHeight,
            scale: heroScale,
            borderRadius: heroRadius,
            boxShadow: heroShadow,
            "--mask-mid": maskMidStop,
            "--mask-tail": maskTailAlpha,
            "--v4-edges-opacity": v5EdgesOpacity,
          } as MotionStyle}
        >
          <motion.div className={styles.v5VideoInner} style={{ height: fullHeightMv }}>
            <ClinicalHeroBackdrop
              src="/images/about/hero-film-poster.webp"
              rightFocal={false}
              renderMedia={className => <AboutHeroFilm className={className} />}
            />
          </motion.div>
          <motion.div className={styles.v5FootShade} style={{ opacity: footShadeOpacity }} />
        </motion.div>
      )}
      <div data-nav-theme="dark">
        <motion.section
          ref={heroRef}
          className={styles.detailHero}
          data-nav-theme="dark"
          style={heroMotionStyle}
        >
          <ClinicalHeroBackdrop
            src="/images/about/hero-film-poster.webp"
            rightFocal={false}
            showMedia={!isFullFoldStage}
            renderMedia={className => <AboutHeroFilm className={className} />}
          />

          <div className={styles.heroInner}>
            <motion.div
              className={styles.heroBreadcrumbs}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: duration.slower, ease: ease.out }}
            >
              <Breadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "About Narayana Health" },
                ]}
                theme="dark"
              />
            </motion.div>

            <h1 className={styles.heroTitle}>
              {reduced ? "About Narayana Health" : <TextSweepEffect
                words={["About Narayana Health"]}
                sweepMs={1200}
                delayMs={80}
                finalColor="var(--dyn-heading)"
              />}
            </h1>

            <motion.p
              className={styles.heroDesc}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: duration.slower, ease: ease.out }}
            >
              Founded by Dr. Devi Prasad Shetty in 2000, Narayana Health blends accessible tertiary expertise, AI-enabled hospital infrastructure, and global quality accreditations across India and Cayman Islands.
            </motion.p>

            <HeroParameters items={ABOUT_HERO_STATS} />

          </div>
        </motion.section>
      </div>

      <DetailStickyBreadcrumb
        currentTitle="About Narayana Health"
        parentLabel="About Us"
        parentHref="/about-us"
        siblingPages={[
          { label: "Story Timeline (2000–2026)", href: "#timeline", description: "Explore the milestones year by year" },
          { label: "Overview Chronicles", href: "#overview", description: "Surgical firsts & strengths" },
          { label: "Honours & Recognition", href: "#honours", description: "JCI, CAP, Guinness & HIMSS" },
          { label: "CSR & Foundation", href: "/csr", description: "Community impact initiatives" },
          { label: "Hospitals & Clinics", href: "/hospitals-clinics", description: "Locate units across India" },
        ]}
        showCurrentTitleSwitcher
        motionKey="about-us-sticky-breadcrumb"
      />

      {/* ─── 2. TIMELINE + OVERVIEW + HONOURS + UNIVERSAL CTA ────────────────── */}
      <main className={`${styles.mainFlowWrapper} ${controls.sectionFlow}`} data-nav-theme="light">
        <AboutTimelineSection />
        <AboutOverviewCarousel />
        <AboutHonoursSection />
        <BlogCtaBanner bg="transparent" navTheme="light" eyebrow={null} sweepTitle={!reduced} />
      </main>

      <ClinicalFloatingSideActions
        consultHref="/book-an-appointment"
        conditionTitle="About Narayana Health"
        pulseQuery="Tell me about Narayana Health hospitals, global accreditations like JCI and HIMSS Stage 6, and how to book an appointment."
      />
    </motion.div>
  );
}
