"use client";

import { useAboutReducedMotion } from "@/components/about/useAboutReducedMotion";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import { useClinicalScrim } from "@/components/ui/ClinicalScrimPreview";
import AboutHeroFilm from "@/components/about/AboutHeroFilm";
import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionStyle } from "framer-motion";
import Breadcrumbs from "@/features/clinical-library/components/ui/Breadcrumbs";
import MobileRollingStats from "@/components/ui/MobileRollingStats";
import RollingNumber from "@/components/ui/RollingNumber";
import TextSweepEffect from "@/features/clinical-library/components/ui/TextSweepEffect";
import DetailStickyBreadcrumb from "@/features/clinical-library/components/ui/DetailStickyBreadcrumb";
import AboutTimelineSection from "@/components/about/AboutTimelineSection";
import AboutOverviewCarousel from "@/components/about/AboutOverviewCarousel";
import AboutHonoursSection from "@/components/about/AboutHonoursSection";
import BlogCtaBanner from "@/features/clinical-library/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { useHeroShrink } from "@/features/clinical-library/lib/useHeroShrink";
import { duration, ease } from "@/lib/motion";
import { ABOUT_HERO_STATS } from "@/data/aboutUsData";
import styles from "./AboutUs.module.css";

export default function AboutUsPage() {
  const { heroMotionStyle, progress } = useHeroShrink("detail");
  const version = useClinicalScrim();
  const heroTheme = version === "v1" ? "light" : "dark";
  const reduced = useAboutReducedMotion();
  const honours = useRef<HTMLElement>(null);
  const { scrollYProgress: honoursEntry } = useScroll({ target: honours, offset: ["start end", "start center"] });
  const { scrollYProgress: honoursExit } = useScroll({ target: honours, offset: ["end end", "end center"] });
  const daylight = useTransform(() => Math.max(
    Math.max(0, Math.min(1, progress.get())) * (1 - honoursEntry.get()),
    honoursExit.get(),
  ));
  const landingWeight = useTransform(progress, value => `${(1 - Math.min(1, Math.max(0, value))) * 100}%`);
  const paper = useTransform(daylight, value => `${value * 100}%`);
  const ink = useTransform(daylight, value => value > 0.45 ? "var(--navy-900)" : "var(--white)");

  const honoursScheme = useTransform(daylight, value => value > 0.45 ? "light" : "dark");

  return (
    <motion.div className={styles.pageContainer} data-version={version} style={{
      "--about-landing-weight": landingWeight, "--about-paper": paper, "--about-ink": ink, "--about-daylight": daylight,
      "--about-honours-scheme": honoursScheme,
    } as MotionStyle}>
      <div data-nav-theme={heroTheme}>
        <motion.section
          className={styles.detailHero}
          data-nav-theme={heroTheme}
          style={heroMotionStyle}
        >
          <ClinicalHeroBackdrop
            src="/images/about/hero-film-poster.webp"
            rightFocal={false}
            renderMedia={className => <AboutHeroFilm className={className} />}
          />

          <div className={styles.heroInner}>
            <motion.div
              className={styles.heroBreadcrumbs}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 0.7, y: 0 }}
              transition={{ duration: duration.slower, ease: ease.out }}
            >
              <Breadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "About Narayana Health" },
                ]}
                theme={heroTheme}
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

            <MobileRollingStats
              items={ABOUT_HERO_STATS.map(({ value, label }) => ({ staticValue: value, label }))}
            />

            <motion.div
              className={styles.desktopStatsContainer}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: duration.slower, ease: ease.out }}
            >
              <div className={styles.desktopStatsGrid} data-hero-stats>
                {ABOUT_HERO_STATS.map((stat, i) => (
                  <div className={styles.desktopMetricItem} key={stat.label}>
                    <div className={styles.desktopMetricInner}>
                      <div className={styles.desktopMetricValue}>
                        <RollingNumber
                          value={stat.value}
                          delay={0.15 + i * 0.08}
                          duration={1.2}
                        />
                      </div>
                      <div className={styles.desktopMetricLabel}>{stat.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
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
          { label: "Hospitals & Clinics", href: "/hospitals", description: "Locate units across India" },
        ]}
        motionKey="about-us-sticky-breadcrumb"
      />

      {/* ─── 2. TIMELINE + OVERVIEW + HONOURS + UNIVERSAL CTA ────────────────── */}
      <main className={styles.mainFlowWrapper} data-nav-theme="light">
        <AboutTimelineSection />
        <AboutOverviewCarousel />
        <AboutHonoursSection sectionRef={honours} />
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
