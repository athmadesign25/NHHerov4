"use client";

import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValue,
  animate,
  useInView,
  useReducedMotion,
} from "framer-motion";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import HeroParameters, { type HeroParameter } from "@/components/ui/HeroParameters";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import styles from "./Hero.module.css";
import { NHSearchExperience } from "@/components/search/NHSearchExperience";
import { searchDockProgress } from "@/components/search/NHSearchExperience/dockProgress";

const STAT_GROUPS = [
  [
    { value: 5000, suffix: "+", label: "Robotic Surgeries\nPerformed" },
    { value: 550000, suffix: "+", label: "Cardiac Consults\nAnnually" },
    { value: 33000, suffix: "+", label: "Image Guided\nProcedures" },
    { value: 8000, suffix: "+", label: "Solid Organ\nTransplants" },
  ],
  [
    { value: 80000, suffix: "+", label: "Chemotherapy Sessions\nAnnually" },
    { value: 15000, suffix: "+", label: "Joint Replacements\nPerformed" },
    { value: 2000, suffix: "+", label: "Bone Marrow\nTransplants" },
    { value: 120000, suffix: "+", label: "Dialysis Sessions\nAnnually" },
  ],
];

/** Mobile labels for the ticker: one line each, in the speciality heroes' style. */
const MOBILE_LABELS: Record<string, string> = {
  "Robotic Surgeries\nPerformed": "Robotic surgeries",
  "Cardiac Consults\nAnnually": "Cardiac consults yearly",
  "Image Guided\nProcedures": "Image-guided procedures",
  "Solid Organ\nTransplants": "Organ transplants",
  "Chemotherapy Sessions\nAnnually": "Chemotherapy sessions yearly",
  "Joint Replacements\nPerformed": "Joint replacements",
  "Bone Marrow\nTransplants": "Bone marrow transplants",
  "Dialysis Sessions\nAnnually": "Dialysis sessions yearly",
};

/** 5000 → "5K", 550000 → "5.5L": the same units the desktop rail counts up to. */
function compactStat(value: number) {
  if (value >= 100000) return `${+(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `${+(value / 1000).toFixed(1)}K`;
  return String(value);
}

/** Every landing stat, for the mobile ticker (the desktop rail rotates them four at a time). */
const MOBILE_STATS: HeroParameter[] = STAT_GROUPS.flat().map(({ value, suffix, label }) => ({
  value: compactStat(value),
  suffix,
  label: label.replace("\n", " "),
  shortLabel: MOBILE_LABELS[label],
}));

export function MetricValueReveal({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-10px" });

  const { unit, to } = (() => {
    if (value >= 100000) return { unit: "L", to: value / 100000 };
    if (value >= 1000) return { unit: "K", to: value / 1000 };
    return { unit: "", to: value };
  })();

  const count = useMotionValue(1);
  const rounded = useTransform(count, (latest) => {
    const num = unit ? latest : Math.round(latest);
    const formattedNum = unit
      ? num.toLocaleString("en-IN", { maximumFractionDigits: 1 })
      : num.toLocaleString("en-IN");
    return formattedNum + unit + suffix;
  });

  useEffect(() => {
    if (!isInView) return;
    const animation = animate(count, to, { duration: 1, ease: [0.16, 1, 0.3, 1] });
    return animation.stop;
  }, [isInView, to, count]);

  return <motion.span ref={ref}>{rounded}</motion.span>;
}

export default function Hero({ islandActionsPreview }: { islandActionsPreview?: boolean }) {
  const reducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [isPulseActive, setIsPulseActive] = useState(false);
  const [currentStatGroup, setCurrentStatGroup] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const heroAnchorRef = useRef<HTMLDivElement>(null);

  // Rotate metric stat group periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStatGroup((prev) => (prev + 1) % STAT_GROUPS.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  // Listen to external openPulseAI events if triggered elsewhere
  useEffect(() => {
    const handleOpenPulse = () => {
      setIsPulseActive(true);
    };
    window.addEventListener("openPulseAI", handleOpenPulse);
    return () => window.removeEventListener("openPulseAI", handleOpenPulse);
  }, []);

  // Use the same scroll distance and responsive spring as the treatments hero.
  const {
    progress: smoothProgress,
    heroScale: mobileHeroScale,
    heroRadius: mobileHeroRadius,
  } = useLibraryHeroBlendShrink();

  // Scale down and round border radius on scroll
  const heroScale = useTransform(smoothProgress, [0, 0.9], [1, 0.88]);
  const heroRadius = useTransform(smoothProgress, [0, 0.9], ["0px", "20px"]);

  // Mobile also drifts up slightly as the search composer docks.
  const [isMobileHero, setIsMobileHero] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px), (max-height: 520px)");
    const sync = () => setIsMobileHero(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const heroDockY = useTransform(searchDockProgress, [0, 1], [0, -26]);

  // Blurs out only once CentreOfExcellence's own header has scrolled up
  // to the vertical center of the viewport — rather than reacting to the
  // Hero wrapper's own scroll travel (which finished, and so started the
  // blur, well before that header was actually in view). Same
  // measure-on-scroll pattern as WhyChooseNH's own exit-blur gating.
  const [heroBlurRange, setHeroBlurRange] = useState<[number, number]>([0, 1]);

  useEffect(() => {
    const BLUR_RANGE_PX = 400;
    const measure = () => {
      const headerEl = document.getElementById("CentreOfExcellence_header");
      if (!headerEl) return;
      const vh = window.innerHeight;
      const headerTop = headerEl.getBoundingClientRect().top + window.scrollY;
      // Trigger point: header's top reaches the vertical center of viewport.
      const center = headerTop - vh / 2;
      setHeroBlurRange([center, center + BLUR_RANGE_PX]);
    };

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        measure();
      });
    };

    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    const settleTimer = setTimeout(measure, 500);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      clearTimeout(settleTimer);
    };
  }, []);

  const { scrollY: heroScrollY } = useScroll();
  const heroBlur = useTransform(heroScrollY, heroBlurRange, ["blur(0px)", "blur(20px)"]);

  // Measure initial hero search position accurately
  const [anchorRect, setAnchorRect] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
  }>({
    top: 520,
    left: 200,
    width: 840,
    height: 136,
  });

  // Read the untransformed layout, rather than a spring's in-flight rectangle.
  // This keeps the resting title-to-search gap identical on scroll-back, font
  // load and mobile browser toolbar/viewport changes.
  useLayoutEffect(() => {
    const anchor = heroAnchorRef.current;
    const hero = anchor?.closest<HTMLElement>("section");
    if (!anchor || !hero) return;
    const measure = () => {
      const bounds = anchor.getBoundingClientRect();
      const frame = hero.getBoundingClientRect();
      const scaleX = frame.width / hero.offsetWidth || 1;
      const scaleY = frame.height / hero.offsetHeight || 1;
      // Preserve the stack's own layout translation while removing only the
      // outer hero's current scale, sticky position and mobile drift.
      const next = {
        top: (bounds.top - frame.top) / scaleY,
        left: (bounds.left - frame.left) / scaleX,
        width: bounds.width / scaleX,
        height: bounds.height / scaleY,
      };
      setAnchorRect(previous => Object.keys(next).every(key =>
        previous[key as keyof typeof next] === next[key as keyof typeof next]
      ) ? previous : next);
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(anchor);
    resize.observe(hero);
    if (anchor.parentElement) resize.observe(anchor.parentElement);
    window.addEventListener("resize", measure);
    return () => { resize.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  // Video playback speed management on active search / pulse AI
  useEffect(() => {
    let intervalId: NodeJS.Timeout | undefined = undefined;

    if (videoRef.current) {
      if (isOpen || isPulseActive) {
        let rate = videoRef.current.playbackRate;
        intervalId = setInterval(() => {
          if (videoRef.current && (isOpen || isPulseActive)) {
            rate -= 0.05;
            if (rate <= 0.1) {
              videoRef.current.pause();
              videoRef.current.playbackRate = 1.0;
              clearInterval(intervalId);
            } else {
              videoRef.current.playbackRate = rate;
            }
          } else {
            clearInterval(intervalId);
          }
        }, 30);
      } else {
        clearInterval(intervalId);
        videoRef.current.playbackRate = 1.0;
        videoRef.current.play().catch((err) => {
          console.log("Playback prevented:", err);
        });
      }
    }
    return () => clearInterval(intervalId);
  }, [isOpen, isPulseActive]);

  return (
    <div
      className={styles.heroStage}
      style={{
        position: "relative",
        zIndex: isPulseActive ? 9999 : "auto",
        background: "transparent",
      }}
    >
      <motion.section
        className={styles.hero}
        id="hero-section-search-first"
        data-nav-theme="dark"
        style={{
          scale: reducedMotion ? 1 : isMobileHero ? mobileHeroScale : heroScale,
          borderRadius: reducedMotion ? 0 : isMobileHero ? mobileHeroRadius : heroRadius,
          filter: reducedMotion ? undefined : heroBlur,
          y: isMobileHero && !reducedMotion ? heroDockY : undefined,
        }}
      >
        <video
          ref={videoRef}
          src="/videos/Hero-Video-New.mp4"
          autoPlay
          muted
          loop
          playsInline
          className={styles.bgVideo}
        />
        <div className={`${styles.videoOverlay} ${isOpen && !isPulseActive ? styles.videoOverlayActive : ""}`} />
        <div className={styles.mobileFold} aria-hidden="true" />

        {/* Side Metrics Carousel */}
        <div className={styles.metricsSideWrap}>
          <motion.div
            initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
            animate={
              isOpen
                ? { opacity: 0, y: 20, filter: "blur(8px)", pointerEvents: "none" }
                : { opacity: 1, y: 0, filter: "blur(0px)", pointerEvents: "auto" }
            }
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className={styles.metricsRow}
          >
            {STAT_GROUPS[currentStatGroup].map((stat, i) => (
              <div className={styles.metricItem} key={i}>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.25, delay: i * 0.05, ease: "easeOut" }}
                    style={{ display: "flex", flexDirection: "column" }}
                  >
                    <div className={styles.metricValue}>
                      <MetricValueReveal value={stat.value} suffix={stat.suffix} />
                    </div>
                    <div className={styles.metricLabel}>
                      {stat.label.split("\n").map((line, idx) => (
                        <React.Fragment key={idx}>
                          {line}
                          {idx !== stat.label.split("\n").length - 1 && <br />}
                        </React.Fragment>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Hero Center Title & Anchor Spacer */}
        <div className={styles.centerWrap}>
          <div className={`${styles.heroStack} ${isOpen ? styles.heroStackActive : ""}`}>
            <div className={`${styles.titleUnit} ${isOpen ? styles.titleHidden : ""}`}>
              <h1 className={styles.headline}>
                <span className={styles.headlineDesktop}><TextSweepEffect words={["Trusted Care, Every Day"]} sweepMs={2600} delayMs={80} finalColor="#FFFFFF" /></span>
                <span className={styles.headlineMobile}><TextSweepEffect words={["Trusted Care,"]} sweepMs={2600} delayMs={80} finalColor="#FFFFFF" /><br /><TextSweepEffect words={["Every Day"]} sweepMs={2600} delayMs={80} finalColor="#FFFFFF" /></span>
              </h1>
              <motion.p
                className={styles.subHeadline}
                initial={{ opacity: 0, y: -16, filter: "blur(12px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: 0.25, duration: 0.5, ease: "easeOut" }}
              >
                Compassion Backed by Expertise
              </motion.p>
            </div>

            {/* Layout spacer reserving the search composer's position in the hero stack */}
            <div
              ref={heroAnchorRef}
              className={`${styles.searchAnchor} ${isMobileHero ? "" : styles.searchAnchorDesktop}`}
              aria-hidden="true"
            />

            {/* Mobile only: the speciality heroes' sideways ticker under the search, on a blurred fold. */}
            <div className={`${styles.mobileStats} ${isOpen ? styles.titleHidden : ""}`}>
              <HeroParameters items={MOBILE_STATS} />
            </div>
          </div>
        </div>
      </motion.section>

      {/* Continuously morphing Search Experience: starts at hero, smoothly scales down to docked pill on scroll */}
      <NHSearchExperience
        islandActionsPreview={islandActionsPreview}
        onOpenChange={setIsOpen}
        scrollProgress={smoothProgress}
        anchorRect={anchorRect}
        onOpenPulseAI={() => setIsPulseActive(true)}
      />
    </div>
  );
}
