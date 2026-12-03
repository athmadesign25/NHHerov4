"use client";

import { clinicalCardImage } from "@/lib/clinicalCardImage";
import { useAboutReducedMotion } from "./useAboutReducedMotion";
import React, { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { ABOUT_OVERVIEW_STORIES } from "@/data/aboutUsData";
import { useCarouselPeekHint } from "@/lib/useCarouselPeekHint";
import { duration, ease } from "@/lib/motion";
import styles from "./AboutOverviewCarousel.module.css";

export default function AboutOverviewCarousel() {
  const reduced = useAboutReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  useCarouselPeekHint(trackRef, ABOUT_OVERVIEW_STORIES.length);

  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 12);
    setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 12);

    const firstCard = el.children[0] as HTMLElement | undefined;
    const step = firstCard ? firstCard.offsetWidth + 20 : 380;
    const idx = Math.round(el.scrollLeft / step);
    setActiveIndex(Math.max(0, Math.min(ABOUT_OVERVIEW_STORIES.length - 1, idx)));
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateScroll();
    el.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll);
    return () => {
      el.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [updateScroll]);

  const scrollByDir = (dir: "left" | "right") => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.children[0] as HTMLElement | undefined;
    const step = firstCard ? firstCard.offsetWidth + 20 : 380;
    el.scrollBy({
      left: dir === "left" ? -step : step,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  const scrollToIndex = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.children[0] as HTMLElement | undefined;
    const step = firstCard ? firstCard.offsetWidth + 20 : 380;
    el.scrollTo({
      left: idx * step,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <section
      id="overview"
      tabIndex={-1}
      className={styles.section}
      data-nav-theme="light"
      aria-label="Narayana Health Clinical Overview Chronicles"
    >
      <div className={styles.headerWrap}>
        <h2 className={styles.sectionTitle}>
          {reduced ? "Overview" : <TextSweepEffect
            words={["Overview"]}
            sweepMs={1200}
            finalColor="var(--slate-900)"
          />}
        </h2>
        <p className={styles.sectionSubtitle}>
          Discover how Narayana Health unites pioneering surgical firsts, proprietary clinical AI, and values-led affordability.
        </p>
      </div>

      <div className={styles.carouselShell}>
        <div className={styles.trackViewport}>
          <div
            className={`${styles.edgeFade} ${styles.edgeFadeLeft} ${canLeft ? styles.edgeFadeVisible : ""}`}
            aria-hidden="true"
          />

          <button
            type="button"
            className={`${styles.desktopArrowBtn} ${styles.arrowLeft} ${!canLeft ? styles.arrowDisabled : ""}`}
            onClick={() => scrollByDir("left")}
            disabled={!canLeft}
            aria-label="Previous overview story"
          >
            <ChevronLeft size={22} strokeWidth={2} />
          </button>

          <div
            ref={trackRef}
            className={styles.track}
            data-fade-left={canLeft ? "true" : "false"}
            data-fade-right={canRight ? "true" : "false"}
          >
            {ABOUT_OVERVIEW_STORIES.map((story, idx) => (
              <motion.div
                key={story.id}
                className={styles.cardSlot}
                initial={reduced ? undefined : { opacity: 0, y: 24 }}
                whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: duration.moderate,
                  delay: Math.min(idx * 0.08, 0.25),
                  ease: ease.spring,
                }}
              >
                <Link
                  href={`/about-us/${story.slug}`}
                  className={styles.storyCard}
                >
                  <Image
                    src={clinicalCardImage(story.image)}
                    alt={story.imageAlt}
                    fill
                    sizes="(max-width: 640px) 82vw, (max-width: 1100px) 340px, 380px"
                    className={styles.cardBgImage}
                  />
                  <div className={styles.cardBody}>
                    <span className={styles.cardCategory}>{story.category}</span>
                    <h3 className={styles.cardTitle}>{story.title}</h3>

                    <div className={styles.cardSubReveal}>
                      <div className={styles.cardSubInner}>
                        <p className={styles.cardExcerpt}>{story.excerpt}</p>
                      </div>
                    </div>

                    <div className={styles.cardBottomSlot}>
                      <div className={styles.restingMeta}>
                        <span>{story.readTime}</span>
                      </div>

                      <div className={styles.hoverCtaWrap}>
                        <span className={styles.readMoreBtn}>
                          <span>Read more</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          <div
            className={`${styles.edgeFade} ${styles.edgeFadeRight} ${canRight ? styles.edgeFadeVisible : ""}`}
            aria-hidden="true"
          />

          <button
            type="button"
            className={`${styles.desktopArrowBtn} ${styles.arrowRight} ${!canRight ? styles.arrowDisabled : ""}`}
            onClick={() => scrollByDir("right")}
            disabled={!canRight}
            aria-label="Next overview story"
          >
            <ChevronRight size={22} strokeWidth={2} />
          </button>
        </div>

        <div className={styles.dotsRow} role="tablist" aria-label="Overview story slides">
          {ABOUT_OVERVIEW_STORIES.map((story, idx) => (
            <button
              key={`dot-${story.id}`}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`Scroll to ${story.title}`}
              onClick={() => scrollToIndex(idx)}
              className={`${styles.dotBtn} ${idx === activeIndex ? styles.dotBtnActive : ""}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
