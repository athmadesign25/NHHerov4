"use client";

import RailScrollButton from "@/components/ui/RailScrollButton";
import edgeStyles from "@/components/ui/EdgeCarousel.module.css";
import CarouselPagination from "@/components/ui/CarouselPagination";
import { clinicalCardImage } from "@/lib/clinicalCardImage";
import { useAboutReducedMotion } from "./useAboutReducedMotion";
import React, { useRef, useState, useEffect, useCallback } from "react";
import LibraryPhotoCard from "@/components/ui/LibraryPhotoCard";
import { motion } from "framer-motion";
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
        <div className={`${styles.trackViewport} ${edgeStyles.viewport}`} data-carousel-layout="edge">
          <RailScrollButton direction="previous" placement="edge" className={edgeStyles.arrow}
            onClick={() => scrollByDir("left")} disabled={!canLeft} aria-label="Previous overview story" />
          <div
            ref={trackRef}
            className={`${styles.track} ${edgeStyles.track}`}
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
                <LibraryPhotoCard
                  placement="rail"
                  title={story.title}
                  category={story.category}
                  image={clinicalCardImage(story.image)}
                  imageAlt={story.imageAlt}
                  description={story.excerpt}
                  metadata={story.readTime}
                  primary={{ href: `/about-us/${story.slug}`, label: "Read more" }}
                />
              </motion.div>
            ))}
          </div>

          <RailScrollButton direction="next" placement="edge" className={edgeStyles.arrow}
            onClick={() => scrollByDir("right")} disabled={!canRight} aria-label="Next overview story" />
        </div>
        <CarouselPagination className={styles.dotsRow} count={ABOUT_OVERVIEW_STORIES.length} activeIndex={activeIndex}
          onSelect={scrollToIndex} label="Overview story" />
      </div>
    </section>
  );
}
