"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import EditorialListingHero from "@/components/blog/EditorialListingHero";
import PhotoControls from "@/components/facility/PhotoControls";
import { HERO_DARK_SURFACE_VARS } from "@/lib/useHeroShrink";
import type { MediaStory } from "./media";
import styles from "./NewsMedia.module.css";

type FeaturedStory = Pick<MediaStory, "image" | "title" | "kind" | "source"> & { href: string };
const slideIntervalMs = 5500;

export default function MediaHero({ slides, children }: { slides: FeaturedStory[]; children: ReactNode }) {
  const [index, select] = useState(0);
  const [paused, setPaused] = useState(false);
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
    if (paused || reducedMotion || !inView || slides.length < 2) return;
    const hero = strip.current?.closest("section");
    if (!hero) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !hero.querySelector("a:is(:focus, :hover), button:not([data-playback]):is(:focus, :hover)")) {
        select(current => (current + 1) % slides.length);
      }
    }, slideIntervalMs);
    return () => window.clearInterval(timer);
  }, [slides.length, paused, inView, reducedMotion]);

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
      <EditorialListingHero
        heroId="news-hero"
        featuredId="latest"
        featuredNavTheme="dark"
        shrinkOnScroll={false}
        image={images[0]}
        imageAlt={story.title}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Media and News" }]}
        title={story.title}
        subtitle={`${story.kind} · ${story.source}`}
        storyCarousel={{
          href: story.href, images, index: activeIndex,
          controls: (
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
              {slides.length > 1 && (
                <button type="button" data-playback className={styles.playback} aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                  onClick={() => setPaused(value => !value)}>
                  {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
                </button>
              )}
            </div>
          ),
        }}
        afterHero={<div id="news-breadcrumb-start" aria-hidden="true" />}
      >
        {children}
      </EditorialListingHero>
    </div>
  );
}
