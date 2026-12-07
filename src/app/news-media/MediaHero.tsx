"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import DetailReadingHero from "@/components/ui/DetailReadingHero";
import controls from "@/components/ui/ListingControls.module.css";
import carouselStyles from "@/components/blog/MoreFromOurBlogCarousel.module.css";
import blogHeroStyles from "@/components/blog/BlogHeroV3.module.css";
import PhotoControls from "@/components/facility/PhotoControls";
import { HERO_DARK_SURFACE_VARS } from "@/lib/useHeroShrink";
import type { MediaStory } from "./media";
import styles from "./NewsMedia.module.css";

type FeaturedStory = Pick<MediaStory, "image" | "mobileHeroImage" | "title" | "kind" | "source"> & { href: string };
const slideIntervalMs = 5500;

export default function MediaHero({ slides, children }: { slides: FeaturedStory[]; children: ReactNode }) {
  const [index, select] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const inView = useInView(strip);
  const reducedMotion = useReducedMotion();
  const activeIndex = index % slides.length;
  const story = slides[activeIndex];
  const images = slides.map(slide => slide.image);
  const heroFlowStyle: React.CSSProperties = {
    ...HERO_DARK_SURFACE_VARS,
    backgroundColor: reducedMotion ? "var(--color-speciality-fold)" : "transparent",
    ["--dyn-heading" as string]: "var(--white)",
    ["--dyn-subtitle" as string]: "rgba(var(--white-rgb), 0.78)",
    ["--featured-title-color" as string]: "var(--white)",
    ["--color-library-hero-base" as string]: reducedMotion ? "var(--color-speciality-fold)" : "var(--news-surface)",
  };

  useEffect(() => {
    if (reducedMotion || !inView || slides.length < 2) return;
    const hero = strip.current?.closest("section");
    if (!hero) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !hero.querySelector("a:is(:focus, :hover), button:not([data-playback]):is(:focus, :hover)")) {
        select(current => (current + 1) % slides.length);
      }
    }, slideIntervalMs);
    return () => window.clearInterval(timer);
  }, [slides.length, inView, reducedMotion]);

  useEffect(() => {
    const scroller = strip.current;
    const selected = scroller?.querySelector('[aria-pressed="true"]');
    if (!scroller || !selected || scroller.scrollWidth <= scroller.clientWidth) return;
    const frame = scroller.getBoundingClientRect();
    const thumb = selected.getBoundingClientRect();
    if (thumb.left < frame.left || thumb.right > frame.right) {
      scroller.scrollBy({ left: (thumb.left + thumb.right - frame.left - frame.right) / 2, behavior: reducedMotion ? "instant" : "smooth" });
    }
  }, [activeIndex, reducedMotion]);

  return (
    <div className={styles.content} style={heroFlowStyle}>
      <DetailReadingHero
        id="news-hero"
        style={{ position: "relative", zIndex: 1, overflow: "hidden" }}
        image={images[0]}
        mobileImage={story.mobileHeroImage}
        slides={images}
        activeIndex={activeIndex}
        imageAlt={story.title}
        rightFocal
        languageSwitcher={false}
        title={story.title}
        titleHref={story.href}
        currentLabel="Media and News"
        introduction={`${story.kind} · ${story.source}`}
        primaryAction={{ href: story.href, label: "Explore story" }}
        secondaryAction={
          <div className={styles.previews}>
            <div ref={strip} className={styles.previewStrip}>
              <PhotoControls
                label="featured story"
                images={images}
                imageLabels={slides.map(slide => slide.title)}
                count={slides.length}
                index={activeIndex}
                select={select}
              />
            </div>
          </div>
        }
        bottomBlend="var(--news-surface)"
      />
      <div id="news-breadcrumb-start" aria-hidden="true" />
      <div id="latest" className={`${blogHeroStyles.featuredCarouselWrapper} ${carouselStyles.editorialFeatured} ${controls.sectionTarget}`} data-nav-theme="dark">
        {children}
      </div>
    </div>
  );
}
