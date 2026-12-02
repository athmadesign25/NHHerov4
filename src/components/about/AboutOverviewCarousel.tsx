"use client";

import { clinicalCardImage } from "@/lib/clinicalCardImage";
import { useAboutReducedMotion } from "./useAboutReducedMotion";
import React, { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, ChevronLeft, ChevronRight, X } from "lucide-react";
import TextSweepEffect from "@/features/clinical-library/components/ui/TextSweepEffect";
import { ABOUT_OVERVIEW_STORIES, AboutOverviewStory } from "@/data/aboutUsData";
import { duration, ease } from "@/lib/motion";
import styles from "./AboutOverviewCarousel.module.css";

export default function AboutOverviewCarousel() {
  const reduced = useAboutReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeStory, setActiveStory] = useState<AboutOverviewStory | null>(null);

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
    const target = el.children[idx] as HTMLElement | undefined;
    if (target) {
      el.scrollTo({
        left: target.offsetLeft - 4,
        behavior: reduced ? "auto" : "smooth",
      });
    }
  };

  const openStoryModal = useCallback((story: AboutOverviewStory) => {
    setActiveStory(story);
    const dlg = dialogRef.current;
    if (dlg && !dlg.open) {
      dlg.showModal();
    }
  }, []);

  const closeStoryModal = () => {
    const dlg = dialogRef.current;
    if (dlg && dlg.open) {
      dlg.close();
    }
    setActiveStory(null);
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
          <button
            type="button"
            className={`${styles.desktopArrowBtn} ${styles.arrowLeft}`}
            onClick={() => scrollByDir("left")}
            disabled={!canLeft}
            aria-label="Previous overview story"
          >
            <ChevronLeft size={20} />
          </button>

          <div ref={trackRef} className={styles.track}>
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
                <article
                  className={styles.storyCard}
                  onClick={() => openStoryModal(story)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openStoryModal(story);
                    }
                  }}
                >
                  <Image
                    src={clinicalCardImage(story.image)}
                    alt={story.imageAlt}
                    fill
                    sizes="(max-width: 768px) 82vw, (max-width: 1024px) 46vw, 390px"
                    className={styles.cardBgImage}
                  />
                  <div className={styles.cardScrim} aria-hidden="true" />


                  <div className={styles.cardBody}>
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
                        <button
                          type="button"
                          className={styles.readMoreBtn}
                          onClick={(e) => {
                            e.stopPropagation();
                            openStoryModal(story);
                          }}
                        >
                          <span>Read more</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              </motion.div>
            ))}
          </div>

          <button
            type="button"
            className={`${styles.desktopArrowBtn} ${styles.arrowRight}`}
            onClick={() => scrollByDir("right")}
            disabled={!canRight}
            aria-label="Next overview story"
          >
            <ChevronRight size={20} />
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

      {/* Accessible Native Dialog Modal */}
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        onCancel={(e) => {
          e.preventDefault();
          closeStoryModal();
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            closeStoryModal();
          }
        }}
        aria-labelledby="overview-dialog-title"
      >
        {activeStory && (
          <div className={styles.dialogInner}>
            <div className={styles.dialogHero}>
              <Image
                src={activeStory.image}
                alt={activeStory.imageAlt}
                fill
                sizes="720px"
                className={styles.dialogHeroImage}
              />
              <div className={styles.dialogHeroScrim} aria-hidden="true" />

              <button
                type="button"
                className={styles.dialogCloseBtn}
                onClick={closeStoryModal}
                aria-label="Close chronicle dialog"
              >
                <X size={18} />
              </button>

              <div className={styles.dialogHeroCopy}>
                <h3 id="overview-dialog-title" className={styles.dialogTitle}>
                  {activeStory.title}
                </h3>
              </div>
            </div>

            <div className={styles.dialogBody}>
              <div className={styles.dialogHighlights}>
                <h4 className={styles.dialogHighlightsTitle}>Key Clinical Highlights</h4>
                {activeStory.highlights.map((h) => (
                  <div key={h} className={styles.dialogHighlightRow}>
                    <CheckCircle2 size={16} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>

              {activeStory.bodyParagraphs.map((para, i) => (
                <p key={i} className={styles.dialogParagraph}>
                  {para}
                </p>
              ))}

              <div className={styles.dialogFooter}>
                <span style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)" }}>
                  {activeStory.author} · {activeStory.readTime}
                </span>
                <Link href={activeStory.ctaHref} className={styles.dialogCtaLink}>
                  <span>{activeStory.ctaLabel}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
