"use client";

import { compactLandingQuery } from "@/lib/landingLayout";

import React, { useRef, useEffect, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  animate,
  useInView,
} from "framer-motion";
import styles from "./CentreOfExcellence.module.css";
import { COE_SPECIALITIES as SPECIALITIES } from "@/data/specialities";

import { ArrowRight } from "lucide-react";
import TextSweepEffect from "@/components/ui/TextSweepEffect";


const RollingNumber = ({ value, isHovered }: { value: string; isHovered: boolean }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: false, margin: "-10px" });
  const hasPlus = value.includes("+");
  const hasK = value.includes("K");
  const hasL = value.includes("L");

  let numValue = parseFloat(value.replace(/,/g, "").replace(/\+/g, "").replace(/K/g, "").replace(/L/g, ""));
  if (hasK) numValue *= 1000;
  if (hasL) numValue *= 100000;

  const [displayValue, setDisplayValue] = useState("0");

  useEffect(() => {
    if (isHovered || isInView) {
      const controls = animate(0, numValue, {
        duration: 0.85,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (val) => {
          const num = Math.round(val);
          if (num >= 100000) {
            setDisplayValue((num / 100000).toLocaleString("en-IN", { maximumFractionDigits: 1 }) + "L");
          } else if (num >= 1000) {
            setDisplayValue((num / 1000).toLocaleString("en-IN", { maximumFractionDigits: 1 }) + "K");
          } else {
            setDisplayValue(num.toLocaleString("en-IN"));
          }
        },
      });
      return () => controls.stop();
    } else {
      setDisplayValue("0");
    }
  }, [isHovered, isInView, numValue]);

  return <span ref={ref}>{displayValue}{hasPlus ? "+" : ""}</span>;
};

function SpecialityCardItem({ spec }: { spec: typeof SPECIALITIES[0] }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Keep the original video paused until the user hovers the card.
  const handleMouseEnter = () => {
    setIsHovered(true);
    videoRef.current?.play().catch(() => {});
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    videoRef.current?.pause();
  };

  return (
    <a
      ref={ref}
      aria-label={spec.name}
      className={styles.specialityCard}
      href={spec.href}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <img
        alt={spec.name}
        loading="lazy"
        src={spec.img}
        className={styles.cardImage}
      />
      {spec.video && (
        <video
          ref={videoRef}
          src={spec.video}
          poster={spec.img}
          preload="metadata"
          className={`${styles.cardVideo} ${isHovered ? styles.cardVideoActive : ""}`}
          muted
          loop
          playsInline
        />
      )}
      <div className={styles.cardTextWrap}>
        {spec.stats && (
          <div className={styles.cardStats}>
            <div className={styles.metricValue}>{spec.stats.value}</div>
            <div className={styles.metricLabel}>{spec.stats.label}</div>
          </div>
        )}
        <div className={styles.specialityNameRow}>
          <span className={styles.specialityName}>{spec.name}</span>
          <ArrowRight className={styles.nameArrow} size={16} strokeWidth={2.5} />
        </div>
        <span className={styles.cardAction}>
          Explore
          <span className={styles.actionUnderline} aria-hidden />
        </span>
      </div>
    </a>
  );
}

// ─── 4 Columns Data Distribution for True Podium Stagger ───
// Distribute every entry; adding a centre requires only a data change.
function specialityColumns(count: number) {
  return Array.from({ length: count }, (_, column) =>
    SPECIALITIES.filter((_, index) => index % count === column));
}

function PodiumColumnTrack({
  colIndex,
  items,
  scrollYProgress,
  screenMode,
  dimOpacity,
  dimBlur,
}: {
  colIndex: number;
  items: typeof SPECIALITIES;
  scrollYProgress: import("framer-motion").MotionValue<number>;
  screenMode: "desktop" | "tablet" | "mobile";
  dimOpacity: import("framer-motion").MotionValue<number>;
  dimBlur: import("framer-motion").MotionValue<string>;
}) {
  const isDesktop = screenMode === "desktop";
  const isTablet = screenMode === "tablet";
  const yMultiplier = isDesktop ? 1.0 : 0.45;

  // Asymmetric continuous parallax rate per column (Odd columns glide faster, Even columns lag gracefully)
  const yOffsets = [
    [40 * yMultiplier, -120 * yMultiplier],
    [-30 * yMultiplier, 80 * yMultiplier],
    [35 * yMultiplier, -90 * yMultiplier],
    [-40 * yMultiplier, 105 * yMultiplier],
  ][colIndex] || [0, 0];

  const y = useTransform(scrollYProgress, [0, 1], yOffsets);

  // Entrance reveal only (0 -> 0.15); combined multiplicatively with the
  // shared `dimOpacity` below (a subtle, partial dim — not a fade to
  // invisible — that only starts once the CTA reaches the navbar,
  // see dimProgress in the parent). The grid itself never fully disappears.
  const entranceOpacity = useTransform(scrollYProgress, [0.0, 0.15], [0.35, 1.0]);
  const opacity = useTransform(
    [entranceOpacity, dimOpacity],
    ([entrance, dim]: number[]) => entrance * dim
  );

  return (
    <motion.div
      className={`${styles.columnTrack} ${styles[`col${colIndex}`]}`}
      style={{ y, opacity, filter: dimBlur }}
    >
      {items.map((spec, idx) => (
        <SpecialityCardItem key={idx} spec={spec} />
      ))}
    </motion.div>
  );
}

export default function CentreOfExcellence() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const gridSectionRef = useRef<HTMLDivElement>(null);
  const columnsContainerRef = useRef<HTMLDivElement>(null);
  const viewAllBtnRef = useRef<HTMLAnchorElement>(null);

  const [screenMode, setScreenMode] = useState<"desktop" | "tablet" | "mobile">("desktop");

  useEffect(() => {
    const updateScreen = () => {
      const w = window.innerWidth;
      if (w <= 640) setScreenMode("mobile");
      else if (window.matchMedia(compactLandingQuery).matches) setScreenMode("tablet");
      else setScreenMode("desktop");
    };
    updateScreen();
    window.addEventListener("resize", updateScreen, { passive: true });
    return () => window.removeEventListener("resize", updateScreen);
  }, []);

  // 1. Continuous Scroll-Driven 4-Column Track Parallax Progression
  const { scrollYProgress: trackProgress } = useScroll({
    target: gridSectionRef,
    offset: ["start 90%", "end 10%"],
  });

  // 2. Seamless bg handoff to Patient Stories:
  // Fades the background to dark *just before* the button scrolls into view.
  const { scrollYProgress: handoffProgress } = useScroll({
    target: gridSectionRef,
    offset: ["end 130%", "end 100%"],
  });
  const handoffOpacity = useTransform(handoffProgress, [0, 1], [0, 1]);

  // 3. Grid Blur & Dim: anchor the exit to the CTA approaching the navbar.
  const [navBoundary, setNavBoundary] = useState(0);
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>("[data-site-nav]");
    const measure = () => {
      const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--space-24"));
      const top = nav ? parseFloat(getComputedStyle(nav).top) || 0 : 0;
      setNavBoundary((nav?.offsetHeight ?? 0) + top + gap);
    };
    measure();
    const resize = new ResizeObserver(measure);
    if (nav) resize.observe(nav);
    window.addEventListener("resize", measure);
    return () => { resize.disconnect(); window.removeEventListener("resize", measure); };
  }, []);
  const { scrollYProgress: dimProgress } = useScroll({
    target: viewAllBtnRef,
    offset: [`start ${navBoundary}px`, "end 0px"],
  });
  const dimOpacity = useTransform(dimProgress, [0, 1], [1, 0.6]);
  const dimBlurPx = useTransform(dimProgress, [0, 1], [0, 5]);
  const dimBlur = useTransform(dimBlurPx, (v) => `blur(${v}px)`);

  return (
    <div ref={wrapperRef} className={styles.wrapper}>
      {/* 1. Title Unit — plain scroll-reveal entrance (whileInView, once),
          same pattern every other homepage section uses. It's normal
          in-flow content now, not a pinned/sticky track, so the grid
          below just follows it directly instead of being held off behind
          a scroll-through — no "keep scrolling" hint needed either. */}
      <section className={styles.titleSection} id="centre-of-excellence">
        <div className={styles.centerContent}>
          <div className={styles.header} id="CentreOfExcellence_header">
            <motion.div
              style={{ color: "var(--black)", marginBottom: "28px" }}
              className="section-eyebrow"
              initial={{ opacity: 0, y: 10, filter: "blur(14px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            >
              CENTRES OF EXCELLENCE
            </motion.div>

            <h2 className={`mobile-section-title ${styles.sectionTitle}`}>
              <TextSweepEffect words={["40+ Specialties, World-class care"]} className={styles.titleGroup} sweepMs={1200} />
            </h2>


          </div>
        </div>
      </section>

      {/* 2. Editorial 4-Column Staggered Tracks (True Podium.global Architecture) */}
      <div ref={gridSectionRef} className={styles.gridSection} data-nav-theme="dark">
        <div className={styles.gridAnimatedWrapper}>
          <div ref={columnsContainerRef} className={styles.columnsContainer}>
            {specialityColumns(screenMode === "desktop" ? 4 : 2).map((items, colIdx) => (
              <PodiumColumnTrack
                key={colIdx}
                colIndex={colIdx}
                items={items}
                scrollYProgress={trackProgress}
                screenMode={screenMode}
                dimOpacity={dimOpacity}
                dimBlur={dimBlur}
              />
            ))}
          </div>

          {/* Seamless Dark Grid Extension with View All Specialties CTA */}
          <div className={styles.gridBottomStrip}>
            <motion.a
              href="/specialities"
              ref={viewAllBtnRef}
              className={styles.viewAllBtn}
              style={{ opacity: dimOpacity, filter: dimBlur }}
            >
              View All Specialties
            </motion.a>
          </div>

          {/* Reversible bg-only handoff to Patient Stories' solid backdrop */}
          <motion.div
            className={styles.handoffPlate}
            style={{ opacity: handoffOpacity }}
            aria-hidden
          />
        </div>
      </div>
    </div>

  );
}
