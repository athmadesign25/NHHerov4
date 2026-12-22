"use client";

import controls from "@/components/ui/ListingControls.module.css";

import DetailReadingHero from "@/components/ui/DetailReadingHero";
import { useAboutReducedMotion } from "@/components/about/useAboutReducedMotion";
import AboutHeroFilm from "@/components/about/AboutHeroFilm";
import { motion, type MotionStyle } from "framer-motion";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import AboutTimelineSection from "@/components/about/AboutTimelineSection";
import AboutOverviewCarousel from "@/components/about/AboutOverviewCarousel";
import AboutHonoursSection from "@/components/about/AboutHonoursSection";
import BlogCtaBanner from "@/features/clinical-library/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { useHeroShrink } from "@/lib/useHeroShrink";
import { ABOUT_HERO_STATS } from "@/data/aboutUsData";
import styles from "./AboutUs.module.css";

export default function AboutUsPage() {
  const { containerRef: heroShrinkRef, wrapperStyle: heroWrapperStyle, heroMotionStyle, pageMotionStyle } =
    useHeroShrink("detail");
  const reduced = useAboutReducedMotion();

  return (
    <motion.div className={styles.pageContainer} data-version="v5" style={{
      ...pageMotionStyle,
      // Same white reading surface as the other detail pages.
      "--about-paper": "100%",
      "--about-ink": "var(--navy-900)",
      "--about-daylight": 1,
    } as MotionStyle}>
      <div ref={heroShrinkRef} data-nav-theme="light" style={heroWrapperStyle}>
        <DetailReadingHero
          style={heroMotionStyle}
          image="/images/about/hero-film-poster.webp"
          rightFocal={false}
          renderMedia={className => <AboutHeroFilm className={className} />}
          languageSwitcher={false}
          title="About Narayana Health"
          introduction="Founded by Dr. Devi Prasad Shetty in 2000, Narayana Health blends accessible tertiary expertise, AI-enabled hospital infrastructure, and global quality accreditations across India and Cayman Islands."
          metrics={ABOUT_HERO_STATS}
        />
      </div>

      <DetailStickyBreadcrumb
        currentTitle="About Narayana Health"
        parentLabel="About Us"
        parentHref="/about-us"
        motionKey="about-us-sticky-breadcrumb"
      />

      {/* ─── 2. TIMELINE + OVERVIEW + HONOURS + UNIVERSAL CTA ────────────────── */}
      <main className={`${styles.mainFlowWrapper} ${controls.sectionFlow}`} data-nav-theme="light">
        <AboutTimelineSection />
        <AboutOverviewCarousel />
        <AboutHonoursSection withArchive />
        <BlogCtaBanner bg="transparent" navTheme="light" sweepTitle={!reduced} />
      </main>

      <ClinicalFloatingSideActions
        consultHref="/book-an-appointment"
        conditionTitle="About Narayana Health"
        pulseQuery="Tell me about Narayana Health hospitals, global accreditations like JCI and HIMSS Stage 6, and how to book an appointment."
      />
    </motion.div>
  );
}
