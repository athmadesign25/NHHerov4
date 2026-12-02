"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion, type MotionValue } from "framer-motion";
import {
  Stethoscope,
  GraduationCap,
  School,
  Radio,
  Smartphone,
  Heart,
  Building2,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { CsrProgramItem } from "@/data/csrData";
import TextSweepEffect from "@/features/clinical-library/components/ui/TextSweepEffect";
import styles from "./CsrProgramsFlow.module.css";

interface CsrProgramsFlowProps {
  programs: CsrProgramItem[];
}

function renderPointIcon(name: string) {
  switch (name) {
    case "camps":
      return <Stethoscope size={17} />;
    case "education":
      return <GraduationCap size={17} />;
    case "school":
      return <School size={17} />;
    case "radio":
      return <Radio size={17} />;
    case "mobile":
      return <Smartphone size={17} />;
    case "heart":
      return <Heart size={17} />;
    case "partnership":
      return <Building2 size={17} />;
    case "scholarship":
      return <GraduationCap size={17} />;
    default:
      return <CheckCircle2 size={17} />;
  }
}

interface StackingProgramCardProps {
  prog: CsrProgramItem;
  index: number;
  isStaticLayout: boolean;
  progress: MotionValue<number>;
}

function StackingProgramCard({
  prog,
  index,
  isStaticLayout,
  progress,
}: StackingProgramCardProps) {
  const isImageRight = prog.imagePosition === "right";
  const detailHref =
    prog.id === "neighborhood-broadcasting"
      ? "/community-radioprogram"
      : `/csr/${prog.id}`;

  // Scroll phases:
  // Transition 1 (Card 1 covers Card 0): [0.06, 0.30]
  // Transition 2 (Card 2 covers Card 1): [0.36, 0.60]
  // Transition 3 (Card 3 covers Card 2): [0.66, 0.88]
  // Pause (0.90 -> 1.00) lets Card 3 rest cleanly before the whole stack scrolls into CTA banner.
  // Smoothstep curve starts softly at y=115% and eases gently into y=0% without sudden speed jumps.
  const y = useTransform(progress, (v) => {
    if (index === 0) return "0%";
    const enterStart = index === 1 ? 0.04 : index === 2 ? 0.35 : 0.66;
    const enterEnd = index === 1 ? 0.30 : index === 2 ? 0.61 : 0.90;
    if (v <= enterStart) return "115%";
    if (v >= enterEnd) return "0%";
    const t = (v - enterStart) / (enterEnd - enterStart);
    const eased = t * t * (3 - 2 * t);
    return `${(1 - eased) * 115}%`;
  });

  // Softly fade 0 -> 1 while rising from 115% to ~104% (strictly BELOW Card i-1's bottom edge),
  // guaranteeing 100% solid opaque fill the moment the card starts overlapping above.
  const opacity = useTransform(progress, (v) => {
    if (index === 0) return 1;
    const enterStart = index === 1 ? 0.04 : index === 2 ? 0.35 : 0.66;
    const enterEnd = index === 1 ? 0.30 : index === 2 ? 0.61 : 0.90;
    const fadeEnd = enterStart + 0.19 * (enterEnd - enterStart);
    if (v <= enterStart) return 0;
    if (v >= fadeEnd) return 1;
    const t = (v - enterStart) / (fadeEnd - enterStart);
    return t * t * (3 - 2 * t);
  });

  // Step buried cards subtly back in a 3D folder perspective (`center top` origin)
  // beginning right as the opaque incoming card meets their bottom edge.
  const scale = useTransform(progress, (v) => {
    const smoothStep = (start: number, end: number) => {
      if (v <= start) return 0;
      if (v >= end) return 1;
      const t = (v - start) / (end - start);
      return t * t * (3 - 2 * t);
    };

    const s1 = smoothStep(0.097, 0.30);
    const s2 = smoothStep(0.407, 0.61);
    const s3 = smoothStep(0.713, 0.90);

    if (index === 0) {
      return 1 - 0.032 * s1 - 0.032 * s2 - 0.032 * s3; // Ends at 0.904
    }
    if (index === 1) {
      return 1 - 0.032 * s2 - 0.032 * s3; // Ends at 0.936
    }
    if (index === 2) {
      return 1 - 0.032 * s3; // Ends at 0.968
    }
    return 1; // Card 3 sits full-width at front
  });

  // Gentle depth veil over buried cards softens exposed top folder tabs while active card stays 100% vivid.
  const depthVeilOpacity = useTransform(progress, (v) => {
    const smoothStep = (start: number, end: number) => {
      if (v <= start) return 0;
      if (v >= end) return 1;
      const t = (v - start) / (end - start);
      return t * t * (3 - 2 * t);
    };

    const s1 = smoothStep(0.097, 0.30);
    const s2 = smoothStep(0.407, 0.61);
    const s3 = smoothStep(0.713, 0.90);

    if (index === 0) return 0.42 * s1 + 0.16 * s2 + 0.12 * s3; // Ends at 0.70
    if (index === 1) return 0.40 * s2 + 0.16 * s3; // Ends at 0.56
    if (index === 2) return 0.38 * s3; // Ends at 0.38
    return 0;
  });

  const pointerEvents = useTransform(progress, (v) => {
    if (index === 0) return v < 0.24 ? "auto" : "none";
    if (index === 1) return v >= 0.24 && v < 0.54 ? "auto" : "none";
    if (index === 2) return v >= 0.54 && v < 0.82 ? "auto" : "none";
    return v >= 0.82 ? "auto" : "none";
  });

  const topOffsets = ["0px", "16px", "32px", "48px"];

  const motionStyle = isStaticLayout
    ? {
        position: "relative" as const,
        top: "auto",
        opacity: 1,
        y: 0,
        scale: 1,
        pointerEvents: "auto" as const,
      }
    : {
        zIndex: index + 1,
        top: topOffsets[index] ?? "48px",
        y,
        opacity,
        scale,
        pointerEvents,
      };

  return (
    <motion.div className={styles.cardLayer} style={motionStyle}>
      <article
        className={`${styles.stackedCard} ${isImageRight ? styles.imageRight : ""}`}
      >
        {/* Image Side: Full-Scale Photo with Gradient Scrim merging into the white text side */}
        <div className={styles.imageSide}>
          <Image
            src={prog.image}
            alt={prog.imageAlt}
            fill
            sizes="(max-width: 900px) 100vw, 560px"
            className={styles.fullScaleImg}
          />

          <div
            className={
              isImageRight ? styles.imageScrimRight : styles.imageScrimLeft
            }
          />

          {prog.statBadge && (
            <div className={styles.floatingStatBadge}>
              <span className={styles.statNumber}>{prog.statBadge.number}</span>
              <span className={styles.statLabel}>{prog.statBadge.label}</span>
            </div>
          )}
        </div>

        {/* Text Side: Pure Solid Opaque White Surface */}
        <div className={styles.textSide}>
          <div className={styles.itemEyebrow}>
            <ShieldCheck size={14} />
            <span>{prog.eyebrow}</span>
          </div>

          <h3 className={styles.itemTitle}>{prog.title}</h3>

          <p className={styles.itemDesc}>{prog.description}</p>

          <div className={styles.pointsList}>
            {prog.points.map((pt, pIdx) => (
              <div key={pIdx} className={styles.pointItem}>
                <div className={styles.pointIconBadge}>
                  {renderPointIcon(pt.iconName)}
                </div>
                <div className={styles.pointContent}>
                  <h4 className={styles.pointHeading}>{pt.title}</h4>
                  <p className={styles.pointBody}>{pt.body}</p>
                </div>
              </div>
            ))}
          </div>

          <Link
            href={detailHref}
            className={styles.knowMoreBtn}
            aria-label={`Know more about ${prog.title}`}
          >
            <span>Know More</span>
          </Link>
        </div>

        {/* Subtle paper-depth veil appears only once a subsequent card docks on top */}
        {!isStaticLayout && (
          <motion.div
            className={styles.cardDepthVeil}
            style={{ opacity: depthVeilOpacity }}
            aria-hidden="true"
          />
        )}
      </article>
    </motion.div>
  );
}

export default function CsrProgramsFlow({ programs }: CsrProgramsFlowProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const reducedMotion = useReducedMotion();
  const rawProgress = useMotionValue(0);
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 280,
    damping: 34,
    mass: 0.3,
    restDelta: 0.0005,
  });

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check, { passive: true });

    const updateScrollProgress = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const stickyViewport = track.firstElementChild as HTMLElement | null;
      const stickyTop = stickyViewport
        ? parseFloat(window.getComputedStyle(stickyViewport).top || "92")
        : 92;
      const viewportHeight = stickyViewport ? stickyViewport.offsetHeight : 576;
      const totalScrollableDistance = Math.max(1, track.offsetHeight - viewportHeight);
      const scrolled = stickyTop - rect.top;
      const currentProgress = Math.min(
        1,
        Math.max(0, scrolled / totalScrollableDistance)
      );
      rawProgress.set(currentProgress);
    };

    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });

    const lenis =
      (window as unknown as { lenis?: { on?: (e: string, cb: () => void) => void; off?: (e: string, cb: () => void) => void }; __lenis?: { on?: (e: string, cb: () => void) => void; off?: (e: string, cb: () => void) => void } }).lenis ||
      (window as unknown as { __lenis?: { on?: (e: string, cb: () => void) => void; off?: (e: string, cb: () => void) => void } }).__lenis;
    if (lenis && typeof lenis.on === "function") {
      lenis.on("scroll", updateScrollProgress);
    }

    const lenisTimer = setTimeout(() => {
      const delayedLenis =
        (window as unknown as { lenis?: { on?: (e: string, cb: () => void) => void }; __lenis?: { on?: (e: string, cb: () => void) => void } }).lenis ||
        (window as unknown as { __lenis?: { on?: (e: string, cb: () => void) => void } }).__lenis;
      if (delayedLenis && typeof delayedLenis.on === "function") {
        delayedLenis.on("scroll", updateScrollProgress);
      }
    }, 300);

    return () => {
      window.removeEventListener("resize", check);
      window.removeEventListener("scroll", updateScrollProgress);
      clearTimeout(lenisTimer);
      if (lenis && typeof lenis.off === "function") {
        lenis.off("scroll", updateScrollProgress);
      }
    };
  }, [rawProgress]);

  const isStaticLayout = isMobile || Boolean(reducedMotion);

  return (
    <section
      id="initiatives"
      className={styles.sectionWrapper}
      data-nav-theme="light"
    >
      <div className={styles.container}>
        <motion.div
          className={styles.headerBlock}
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 className={styles.sectionTitle}>
            <TextSweepEffect
              words={["Pioneering Grassroots Change"]}
              sweepMs={1400}
              finalColor="#0f172a"
            />
          </h2>
          <p className={styles.sectionSubtitle}>
            Four foundational initiatives driving measurable preventive health,
            educational upliftment, and community dialogue across rural India.
          </p>
        </motion.div>

        <div
          ref={trackRef}
          className={`${styles.stackingTrack} ${isStaticLayout ? styles.stackingTrackStatic : ""}`}
        >
          <div className={styles.stickyViewport}>
            <div className={styles.stackClipStage}>
              <div className={styles.stackContentFrame}>
                {programs.map((prog, index) => (
                  <StackingProgramCard
                    key={prog.id}
                    prog={prog}
                    index={index}
                    isStaticLayout={isStaticLayout}
                    progress={smoothProgress}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
