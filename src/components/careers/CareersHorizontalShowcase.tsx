"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValueEvent,
  useReducedMotion,
} from "framer-motion";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { CAREERS_SHOWCASE_CARDS, CareerShowcaseCardItem } from "@/data/careersData";
import styles from "./CareersHorizontalShowcase.module.css";

interface CareersHorizontalShowcaseProps {
  onSelectCard?: (card: CareerShowcaseCardItem) => void;
}

export default function CareersHorizontalShowcase({
  onSelectCard,
}: CareersHorizontalShowcaseProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [isDesktop, setIsDesktop] = useState(true);
  const [maxTranslate, setMaxTranslate] = useState(0);
  const [isLightSurface, setIsLightSurface] = useState(false);

  // Measure horizontal travel distance on desktop and keep it synced on resize
  useEffect(() => {
    const updateMetrics = () => {
      const desktop = window.innerWidth > 1024;
      setIsDesktop(desktop);

      if (desktop && maskRef.current && trackRef.current) {
        const computed = window.getComputedStyle(trackRef.current);
        const paddingRight = parseFloat(computed.paddingRight) || 0;
        const panels = trackRef.current.querySelectorAll<HTMLElement>("[data-showcase-panel]");
        const lastPanel = panels[panels.length - 1];
        const totalTrackWidth = lastPanel
          ? lastPanel.offsetLeft + lastPanel.offsetWidth + paddingRight
          : trackRef.current.offsetWidth;
        const overflow = totalTrackWidth - maskRef.current.clientWidth;
        setMaxTranslate(Math.max(0, overflow));
      } else {
        setMaxTranslate(0);
      }
    };

    updateMetrics();

    const resizeObserver = new ResizeObserver(updateMetrics);
    if (maskRef.current) resizeObserver.observe(maskRef.current);
    if (trackRef.current) resizeObserver.observe(trackRef.current);
    window.addEventListener("resize", updateMetrics, { passive: true });

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateMetrics);
    };
  }, []);

  // Smooth dark-blue (--navy-900) to white (--color-surface) transition as section fills the viewport
  const { scrollYProgress: enterProgress } = useScroll({
    target: runwayRef,
    offset: ["start end", "start start"],
  });

  const smoothEnterProgress = useSpring(enterProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.25,
  });

  const whiteBgOpacity = useTransform(smoothEnterProgress, [0.45, 0.96], [0, 1]);

  const darkFadeOpacity = useTransform(whiteBgOpacity, (v) => 1 - v);

  useMotionValueEvent(whiteBgOpacity, "change", (latest) => {
    setIsLightSurface(latest > 0.5);
  });

  // Scroll-driven horizontal swipe progress across the sticky runway (desktop)
  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    mass: 0.25,
  });

  // Complete horizontal travel by 88% of the runway so the last card locks cleanly
  // to the right gutter and settles before normal vertical scrolling resumes.
  const x = useTransform(smoothProgress, [0.04, 0.88], [0, -maxTranslate]);

  useEffect(() => {
    const mask = maskRef.current;
    const runway = runwayRef.current;
    if (!mask || !runway || !isDesktop || prefersReducedMotion || !maxTranslate) return;

    let pointer: { id: number; x: number; y: number } | null = null;
    let dragging = false;

    const advance = (distance: number) => {
      const bounds = runway.getBoundingClientRect();
      const travel = bounds.height - window.innerHeight;
      if (travel <= 0) return;
      const start = travel * 0.04;
      const end = travel * 0.88;
      const position = Math.min(end, Math.max(start, -bounds.top));
      const next = Math.min(end, Math.max(start, position + distance * (end - start) / maxTranslate));
      if (next !== position) window.scrollBy({ top: bounds.top + next, behavior: "instant" });
    };

    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      dragging = false;
    };
    const move = (event: PointerEvent) => {
      if (!pointer || event.pointerId !== pointer.id) return;
      const dx = pointer.x - event.clientX;
      const dy = pointer.y - event.clientY;
      if (!dragging) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
        if (Math.abs(dy) >= Math.abs(dx)) {
          pointer = null;
          return;
        }
        mask.setPointerCapture(event.pointerId);
        dragging = true;
      }
      advance(dx);
      pointer.x = event.clientX;
    };
    const end = (event: PointerEvent) => {
      if (pointer?.id === event.pointerId) pointer = null;
    };
    const click = (event: MouseEvent) => {
      if (dragging && event.detail) {
        event.preventDefault();
        event.stopPropagation();
      }
      dragging = false;
    };
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? mask.clientWidth : 1;
      advance(event.deltaX * unit);
    };
    mask.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    mask.addEventListener("click", click, true);
    mask.addEventListener("wheel", wheel, { passive: false });
    return () => {
      mask.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      mask.removeEventListener("click", click, true);
      mask.removeEventListener("wheel", wheel);
    };
  }, [isDesktop, prefersReducedMotion, maxTranslate]);

  const handleCardExplore = (card: CareerShowcaseCardItem) => {
    if (onSelectCard) {
      onSelectCard(card);
      return;
    }
    const targetEl = document.getElementById(card.targetSectionId);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      ref={runwayRef}
      id="careers-explore"
      className={styles.scrollRunway}
      data-nav-theme={isLightSurface || prefersReducedMotion ? "light" : "dark"}
      aria-label="Explore Careers at Narayana Health"
    >
      <div className={styles.stickyViewport}>
        {/* Smooth --navy-900 -> --color-surface crossfade layer */}
        <motion.div
          className={styles.whiteBackdrop}
          style={{ opacity: prefersReducedMotion ? 1 : whiteBgOpacity }}
          aria-hidden="true"
        />

        {/* Web edge fades: navy on the dark background, white once the surface crossfades to light */}
        <motion.div
          className={`${styles.edgeFades} ${styles.edgeFadesDark}`}
          style={{ opacity: prefersReducedMotion ? 0 : darkFadeOpacity }}
          aria-hidden="true"
        />
        <motion.div
          className={`${styles.edgeFades} ${styles.edgeFadesLight}`}
          style={{ opacity: prefersReducedMotion ? 1 : whiteBgOpacity }}
          aria-hidden="true"
        />

        <div ref={maskRef} className={styles.trackMask}>
          <motion.div
            ref={trackRef}
            className={styles.horizontalTrack}
            style={isDesktop && !prefersReducedMotion ? { x } : undefined}
          >
            {CAREERS_SHOWCASE_CARDS.map((card) => (
              <div
                key={card.id}
                data-showcase-panel="true"
                className={styles.panelInner}
              >
                <article className={styles.valueCard}>
                  <div className={styles.valueContent}>
                    <div className={styles.valueContentText}>
                      <h3 className={styles.cardTitle}>
                        <TextSweepEffect
                          words={[card.title]}
                          sweepMs={1200}
                          delayMs={80}
                          finalColor="currentColor"
                        />
                      </h3>
                      <p className={styles.cardDesc}>{card.description}</p>

                      <div className={styles.ctaWrap}>
                        {card.id === "about-narayana-health" ? (
                          <Link
                            href="/about-us"
                            className={styles.cardAction}
                            aria-label={`Explore ${card.title}`}
                          >
                            {card.ctaLabel}
                            <span className={styles.actionUnderline} aria-hidden="true" />
                          </Link>
                        ) : (
                          <button
                            type="button"
                            className={styles.cardAction}
                            onClick={() => handleCardExplore(card)}
                            aria-label={`Explore ${card.title}`}
                          >
                            {card.ctaLabel}
                            <span className={styles.actionUnderline} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className={styles.valueMedia}>
                    <Image
                      draggable={false}
                      src={card.image}
                      alt={card.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, min(74vw, 960px)"
                      className={styles.coverImage}
                      loading="lazy"
                    />
                    <div className={styles.heroOverlays} aria-hidden="true">
                      <div className={styles.bottomGlassOverlay} />
                      <div className={styles.bottomScrimOverlay} />
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
