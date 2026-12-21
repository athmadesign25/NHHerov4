"use client";

import { warmClinicalImage } from "@/lib/clinicalCardImage";
import LibraryPhotoCard, { CardAuthor } from "@/components/ui/LibraryPhotoCard";
import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion, useTransform, useMotionValue, MotionValue } from "framer-motion";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { buildCardHoverReading } from "@/components/ui/CardTitleText";
import { ArticleItem, ARTICLES_DIRECTORY_DATA } from "@/data/articlesDirectoryData";
import useMouseDragScroll from "@/components/ui/useMouseDragScroll";
import { useCarouselPeekHint } from "@/lib/useCarouselPeekHint";
import CarouselPagination from "@/components/ui/CarouselPagination";
import RailScrollButton from "@/components/ui/RailScrollButton";
import edgeStyles from "@/components/ui/EdgeCarousel.module.css";
import styles from "@/features/clinical-library/components/blog/MoreFromOurBlogCarousel.module.css";

export interface FeaturedStory {
  href: string;
  external?: boolean;
  title: string;
  image: string;
  category: string;
  author: string;
  authorAvatar?: string;
  publishedDate?: string;
  description?: string;
  action: string;
}

type MoreFromOurBlogCarouselProps = (
  { articles: ArticleItem[]; stories?: never } | { stories: FeaturedStory[]; articles?: never }
) & {
  title?: string;
  subtitle?: string;
  scrollYProgress?: MotionValue<number>;
  seamless?: boolean;
  hideHeader?: boolean;
  className?: string;
  tone?: "light" | "dark";
  layout?: "edge" | "contained";
  renderCard?: (story: FeaturedStory) => React.ReactNode;
}

export default function MoreFromOurBlogCarousel({
  articles,
  stories,
  title,
  subtitle,
  scrollYProgress,
  seamless = false,
  hideHeader = false,
  className,
  tone = "light",
  layout = "edge",
  renderCard,
}: MoreFromOurBlogCarouselProps) {
  const fallbackProgress = useMotionValue(tone === "dark" ? 0 : 1);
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
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeDot, setActiveDot] = useState(0);
  const [dotCount, setDotCount] = useState(0);

  const cards = React.useMemo<FeaturedStory[]>(() => {
    if (stories) return stories;
    const chosen = articles ?? [];
    const additional = ARTICLES_DIRECTORY_DATA.filter(article => !chosen.some(item => item.slug === article.slug));
    const selection = chosen.length >= 6 ? chosen : [...chosen, ...additional].slice(0, 8);
    return selection.map(item => ({
      href: `/blog/${item.slug}`, title: item.title, category: item.category,
      image: item.cardImage ?? warmClinicalImage(item.image || "/images/articles/blog_heart_health.png", "card"),
      publishedDate: item.publishedDate, author: item.author, authorAvatar: item.authorAvatar,
      description: buildCardHoverReading([item.overview, item.summary, item.sections?.[0]?.body]),
      action: "Read more",
    }));
  }, [articles, stories]);

  const totalCards = cards.length;
  useCarouselPeekHint(scrollRef, totalCards);
  useMouseDragScroll(scrollRef, totalCards);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);

    const step = el.children.length > 1
      ? (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft
      : clientWidth;
    const last = scrollWidth - clientWidth;
    const count = last > 1 ? Math.min(totalCards, 6, 1 + Math.ceil(last / Math.max(1, step))) : 0;
    setDotCount(count);
    setActiveDot(count > 1 ? Math.round(scrollLeft / last * (count - 1)) : 0);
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

    const first = el.children[0] as HTMLElement;
    const second = el.children[1] as HTMLElement | undefined;
    const step = second ? second.offsetLeft - first.offsetLeft : el.clientWidth;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    el.scrollBy({ left: dir === "left" ? -step : step, behavior });
  };

  const scrollToDot = (index: number) => {
    const el = scrollRef.current;
    if (!el || dotCount < 2) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    el.scrollTo({ left: index / (dotCount - 1) * (el.scrollWidth - el.clientWidth), behavior });
  };

  if (!totalCards) return null;

  return (
    <section
      className={`${styles.carouselSection} ${seamless ? styles.carouselSectionSeamless : ""} ${layout === "contained" ? styles.carouselSectionContained : ""} ${className || ""}`}
      aria-label={title}
      data-nav-theme={tone}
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

        <motion.div className={`${styles.carouselWrapper} ${edgeStyles.viewport}`} data-carousel-layout={layout}
          style={{
            ["--carousel-arrow-bg" as string]: navBtnBg,
            ["--carousel-arrow-border" as string]: navBtnBorder,
            ["--carousel-arrow-ink" as string]: navBtnColor,
          }}>
          {(canScrollLeft || canScrollRight) && <RailScrollButton direction="previous" placement="edge" className={edgeStyles.arrow}
            onClick={() => scrollByDirection("left")} disabled={!canScrollLeft}
            aria-label={stories ? "Previous stories" : "Previous articles"} />}
          <div
            ref={scrollRef}
            data-lenis-prevent-horizontal
            role="group"
            aria-label={title || (stories ? "Stories" : "Articles")}
            tabIndex={canScrollLeft || canScrollRight ? 0 : undefined}
            onKeyDown={event => {
              if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
              if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                scrollByDirection(event.key === "ArrowLeft" ? "left" : "right");
              }
            }}
            className={`${styles.track} ${edgeStyles.track}`}
            data-fade-left={canScrollLeft ? "true" : "false"}
            data-fade-right={canScrollRight ? "true" : "false"}
          >
            {cards.map(item => (
              <div key={item.href} className={styles.cardItem}>
                {renderCard ? renderCard(item) : <LibraryPhotoCard
                  placement="rail"
                  title={item.title}
                  category={item.category}
                  image={item.image}
                  description={item.description}
                  badge={item.publishedDate}
                  metadata={<CardAuthor name={item.author} avatar={item.authorAvatar} />}
                  primary={{ href: item.href, label: item.action, external: item.external }}
                />}
              </div>
            ))}
          </div>

          {(canScrollLeft || canScrollRight) && <RailScrollButton direction="next" placement="edge" className={edgeStyles.arrow}
            onClick={() => scrollByDirection("right")} disabled={!canScrollRight}
            aria-label={stories ? "Next stories" : "Next articles"} />}
        </motion.div>

        {dotCount > 1 && <motion.div className={styles.controlsRow} data-stories={stories ? true : undefined} style={{
          ["--carousel-dot-current" as string]: dotActiveColor,
          ["--carousel-dot-ink" as string]: dotInactiveColor,
        }}>
          <CarouselPagination count={dotCount} activeIndex={activeDot} onSelect={scrollToDot} label={stories ? "Stories" : "Articles"} />
        </motion.div>}
      </div>
    </section>
  );
}
