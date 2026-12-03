"use client";

import { warmClinicalImage } from "@/lib/clinicalCardImage";
import React, { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useTransform, useMotionValue, MotionValue } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import TextSweepEffect from "@/features/clinical-library/components/ui/TextSweepEffect";
import { CardTitleText, buildCardHoverReading } from "@/components/ui/CardTitleText";
import { ArticleItem, ARTICLES_DIRECTORY_DATA } from "@/data/articlesDirectoryData";
import { useCarouselPeekHint } from "@/lib/useCarouselPeekHint";
import styles from "@/features/clinical-library/components/blog/MoreFromOurBlogCarousel.module.css";

interface MoreFromOurBlogCarouselProps {
  articles: ArticleItem[];
  title?: string;
  subtitle?: string;
  scrollYProgress?: MotionValue<number>;
  seamless?: boolean;
  hideHeader?: boolean;
  className?: string;
}

export default function MoreFromOurBlogCarousel({
  articles,
  title,
  subtitle,
  scrollYProgress,
  seamless = false,
  hideHeader = false,
  className,
}: MoreFromOurBlogCarouselProps) {
  const fallbackProgress = useMotionValue(1);
  const activeProgress = scrollYProgress || fallbackProgress;

  // Dynamic text & control colors driven by scroll progress (exact V2 detail page curve: 0..0.44 dark/black, 0.64..1 white)
  const eyebrowColor = useTransform(
    activeProgress,
    [0, 0.44, 0.64, 1],
    ["rgba(255, 255, 255, 0.72)", "rgba(255, 255, 255, 0.80)", "#034EA2", "#034EA2"]
  );
  const titleColor = useTransform(
    activeProgress,
    [0, 0.44, 0.64, 1],
    ["#ffffff", "#ffffff", "#0f172a", "#0f172a"]
  );
  const subtitleColor = useTransform(
    activeProgress,
    [0, 0.44, 0.64, 1],
    ["rgba(255, 255, 255, 0.76)", "rgba(255, 255, 255, 0.82)", "#475569", "#64748b"]
  );
  const navBtnBg = useTransform(
    activeProgress,
    [0, 0.44, 0.64, 1],
    ["rgba(255, 255, 255, 0.14)", "rgba(255, 255, 255, 0.18)", "#ffffff", "#ffffff"]
  );
  const navBtnBorder = useTransform(
    activeProgress,
    [0, 0.44, 0.64, 1],
    ["rgba(255, 255, 255, 0.26)", "rgba(255, 255, 255, 0.30)", "#cbd5e1", "#cbd5e1"]
  );
  const navBtnColor = useTransform(
    activeProgress,
    [0, 0.44, 0.64, 1],
    ["#ffffff", "#ffffff", "#0f172a", "#0f172a"]
  );
  // Indicator dots matching Patient Stories standard: 6px pill expanding to 18px, smooth color handoff
  const dotInactiveColor = useTransform(
    activeProgress,
    [0, 0.44, 0.64, 1],
    ["rgba(255, 255, 255, 0.28)", "rgba(255, 255, 255, 0.32)", "rgba(15, 23, 42, 0.20)", "rgba(15, 23, 42, 0.20)"]
  );
  const dotActiveColor = useTransform(
    activeProgress,
    [0, 0.44, 0.64, 1],
    ["rgba(255, 255, 255, 0.95)", "rgba(255, 255, 255, 0.95)", "#034EA2", "#034EA2"]
  );
  const edgeFadeLeftBg = useTransform(
    activeProgress,
    [0, 0.44, 0.64, 1],
    [
      "linear-gradient(90deg, rgba(6, 12, 24, 0.96) 0%, rgba(6, 12, 24, 0.72) 44%, rgba(6, 12, 24, 0) 100%)",
      "linear-gradient(90deg, rgba(11, 20, 38, 0.94) 0%, rgba(11, 20, 38, 0.70) 44%, rgba(11, 20, 38, 0) 100%)",
      "linear-gradient(90deg, rgba(238, 243, 249, 0.94) 0%, rgba(238, 243, 249, 0.70) 44%, rgba(238, 243, 249, 0) 100%)",
      "linear-gradient(90deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.74) 44%, rgba(255, 255, 255, 0) 100%)",
    ]
  );
  const edgeFadeRightBg = useTransform(
    activeProgress,
    [0, 0.44, 0.64, 1],
    [
      "linear-gradient(270deg, rgba(6, 12, 24, 0.96) 0%, rgba(6, 12, 24, 0.72) 44%, rgba(6, 12, 24, 0) 100%)",
      "linear-gradient(270deg, rgba(11, 20, 38, 0.94) 0%, rgba(11, 20, 38, 0.70) 44%, rgba(11, 20, 38, 0) 100%)",
      "linear-gradient(270deg, rgba(238, 243, 249, 0.94) 0%, rgba(238, 243, 249, 0.70) 44%, rgba(238, 243, 249, 0) 100%)",
      "linear-gradient(270deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.74) 44%, rgba(255, 255, 255, 0) 100%)",
    ]
  );
  const scrollRef = useRef<HTMLDivElement>(null);
  useCarouselPeekHint(scrollRef, articles?.length ?? 0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  // Ensure we have at least 6-8 articles so the corridor can continuously rotate
  const displayArticles = React.useMemo(() => {
    if (!articles || articles.length === 0) return ARTICLES_DIRECTORY_DATA.slice(0, 8);
    if (articles.length >= 6) return articles;
    const additional = ARTICLES_DIRECTORY_DATA.filter((a) => !articles.some((item) => item.slug === a.slug));
    return [...articles, ...additional].slice(0, 8);
  }, [articles]);

  const totalCards = displayArticles.length;

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);

    const card = el.querySelector(`.${styles.cardItem}`) as HTMLElement;
    const cardWidth = card ? card.offsetWidth + 20 : 360;
    const newIdx = Math.round(scrollLeft / cardWidth);
    setActiveIndex(Math.min(Math.max(newIdx, 0), totalCards - 1));
  }, [totalCards]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateScrollState();
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState]);


  const scrollByDirection = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;

    const card = el.querySelector(`.${styles.cardItem}`) as HTMLElement;
    const cardWidth = card ? card.offsetWidth + 20 : 360;
    const scrollAmount = dir === "left" ? -cardWidth : cardWidth;
    el.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  const scrollToDot = (dotIdx: number) => {
    const el = scrollRef.current;
    if (!el) return;

    const card = el.querySelector(`.${styles.cardItem}`) as HTMLElement;
    const cardWidth = card ? card.offsetWidth + 20 : 360;
    el.scrollTo({ left: dotIdx * cardWidth, behavior: "smooth" });
  };

  const getAuthorInitials = (author: string) => {
    if (author.toLowerCase().includes("narayana health")) return "NH";
    const parts = author.replace(/^Dr\.\s*/i, "").trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return author.slice(0, 2).toUpperCase();
  };

  if (!displayArticles || displayArticles.length === 0) return null;

  return (
    <section
      className={`${styles.carouselSection} ${seamless ? styles.carouselSectionSeamless : ""} ${className || ""}`}
      aria-label={title}
      data-nav-theme="light"
    >
      <div className={styles.container}>
        {/* Section Header (Optional) */}
        {!hideHeader && (title || subtitle) && (
          <div className={styles.header}>
            {title && (
              <motion.h2
                className={styles.title}
                style={{
                  color: seamless ? "var(--dyn-heading)" : titleColor,
                  ["--featured-title-color" as string]: seamless ? "var(--dyn-heading)" : titleColor,
                }}
              >
                <TextSweepEffect
                  words={[title]}
                  sweepMs={1400}
                  finalColor="var(--featured-title-color, #0f172a)"
                />
              </motion.h2>
            )}
            {subtitle && (
              <motion.p className={styles.subtitle} style={{ color: seamless ? "var(--dyn-subtitle)" : subtitleColor }}>
                {subtitle}
              </motion.p>
            )}
          </div>
        )}

        {/* Carousel Scroll Track with Outer Margin Gradient Fades & Floating Arrows */}
        <div className={styles.carouselWrapper}>
          <motion.div
            className={`${styles.edgeFade} ${styles.edgeFadeLeft} ${canScrollLeft ? styles.edgeFadeVisible : ""}`}
            style={{ background: seamless ? "linear-gradient(to right, var(--color-library-hero-base), transparent)" : edgeFadeLeftBg }}
            aria-hidden="true"
          />

          {/* Left Arrow Floating Over Cards (Patient Stories style) */}
          <motion.button
            type="button"
            className={`${styles.navBtn} ${styles.navBtnFloating} ${styles.navBtnLeft} ${!canScrollLeft ? styles.navBtnDisabled : ""}`}
            style={{
              backgroundColor: navBtnBg,
              borderColor: navBtnBorder,
              color: navBtnColor,
            }}
            onClick={() => scrollByDirection("left")}
            disabled={!canScrollLeft}
            aria-label="Previous articles"
          >
            <ChevronLeft size={22} strokeWidth={2} />
          </motion.button>

          <div
            ref={scrollRef}
            className={styles.track}
            data-fade-left={canScrollLeft ? "true" : "false"}
            data-fade-right={canScrollRight ? "true" : "false"}
          >
            {displayArticles.map((item) => {
              const initials = getAuthorInitials(item.author);
              const isNH = initials === "NH";

              return (
                <div key={item.id} className={styles.cardItem}>
                  <div className={styles.blogCard}>
                    {/* Top Right Date Badge */}
                    <div className={styles.dateBadge}>
                      <span>{item.publishedDate}</span>
                    </div>

                    {/* Full Background Image */}
                    <Image
                      src={warmClinicalImage(item.image || "/images/articles/blog_heart_health.png", "card")}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 82vw, (max-width: 1100px) 340px, 380px"
                      className={styles.cardBgImage}
                    />

                    {/* Signature Multi-Stop Gradient Scrim (Exact Figma "Image fade") */}
                    <div className={styles.cardOverlay} />

                    {/* Bottom Card Content Layered On Gradient */}
                    <div className={styles.cardContent}>
                      <div className={styles.cardTextGroup}>
                        <div className={styles.cardCategory}>{item.category}</div>

                        <Link href={`/blog/${item.slug}`} className={styles.cardTitleLink}>
                          <h3 className={styles.cardTitle} title={item.title}>
                            <CardTitleText title={item.title} />
                          </h3>
                        </Link>

                        <div className={styles.cardSubReveal}>
                          <div className={styles.cardSubInner}>
                            <p className={styles.cardSub}>
                              {buildCardHoverReading([
                                item.overview,
                                item.summary,
                                item.sections?.[0]?.body,
                              ])}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Card Bottom Slot: Resting (Author + Arrow) vs Hover Full CTA ("Read more") */}
                      <div className={styles.cardBottomSlot}>
                        <div className={styles.cardRestingBottom}>
                          <div className={styles.authorGroup}>
                            <div className={styles.authorBadge}>
                              {item.authorAvatar ? (
                                <Image
                                  src={item.authorAvatar}
                                  alt={item.author}
                                  width={24}
                                  height={24}
                                  className={styles.authorImg}
                                />
                              ) : (
                                <span className={styles.authorInitials}>{initials}</span>
                              )}
                            </div>
                            <span className={styles.authorName}>{item.author}</span>
                          </div>
                        </div>

                        <div className={styles.cardActions}>
                          <Link href={`/blog/${item.slug}`} className={styles.cardDetailBtn}>
                            <span>Read more</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <motion.div
            className={`${styles.edgeFade} ${styles.edgeFadeRight} ${canScrollRight ? styles.edgeFadeVisible : ""}`}
            style={{ background: seamless ? "linear-gradient(to left, var(--color-library-hero-base), transparent)" : edgeFadeRightBg }}
            aria-hidden="true"
          />

          {/* Right Arrow Floating Over Cards (Patient Stories style) */}
          <motion.button
            type="button"
            className={`${styles.navBtn} ${styles.navBtnFloating} ${styles.navBtnRight} ${!canScrollRight ? styles.navBtnDisabled : ""}`}
            style={{
              backgroundColor: navBtnBg,
              borderColor: navBtnBorder,
              color: navBtnColor,
            }}
            onClick={() => scrollByDirection("right")}
            disabled={!canScrollRight}
            aria-label="Next articles"
          >
            <ChevronRight size={22} strokeWidth={2} />
          </motion.button>
        </div>

        {/* Carousel Indicator Dots Row (Centered below cards like in Patient Stories) */}
        <div className={styles.controlsRow}>
          {/* Pagination Dots — Exactly matching Patient Stories standard (6px pill, expands to 18px on active, no grey capsule wrapper) */}
          <div className={styles.dotsWrap}>
            {Array.from({ length: Math.min(totalCards, 6) }).map((_, dotIdx) => {
              const isActive = Math.min(activeIndex, 5) === dotIdx;
              return (
                <motion.button
                  key={dotIdx}
                  type="button"
                  onClick={() => scrollToDot(dotIdx)}
                  className={`${styles.dot} ${isActive ? styles.dotActive : ""}`}
                  style={{
                    backgroundColor: isActive ? dotActiveColor : dotInactiveColor,
                  }}
                  aria-label={`Go to slide ${dotIdx + 1}`}
                  aria-current={isActive ? "true" : undefined}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
