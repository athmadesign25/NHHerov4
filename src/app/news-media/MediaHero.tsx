"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import EditorialListingHero from "@/components/blog/EditorialListingHero";
import PhotoControls from "@/components/facility/PhotoControls";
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

  useEffect(() => {
    if (reducedMotion || !inView || slides.length < 2) return;
    const hero = strip.current?.closest("section");
    if (!hero) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !hero.querySelector("a:is(:focus, :hover), button:is(:focus, :hover)")) {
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
    <div className={styles.content}>
      <EditorialListingHero
        heroId="news-hero"
        featuredId="latest"
        image={images[0]}
        mobileImage={story.mobileHeroImage}
        imageAlt={story.title}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Media and News" }]}
        title={story.title}
        subtitle={
          story.source && story.source !== "Narayana Health"
            ? `${story.kind} · ${story.source}`
            : story.kind
        }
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
