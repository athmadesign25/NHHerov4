"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import { HEALTH_LIBRARY_SIBLING_PAGES } from "@/components/ui/StickyBreadcrumbBar";
import type { MediaStory } from "./media";
import styles from "./NewsMedia.module.css";

export default function MediaHero({ slides, children }: { slides: MediaStory[]; children: ReactNode }) {
  const [index, select] = useState(0);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const reduced = useReducedMotion();
  const { heroMotionStyle, pageMotionStyle } = useLibraryHeroBlendShrink();
  const current = slides[index];

  useEffect(() => {
    if (reduced || !inView || keyboardFocus || slides.length < 2) return;
    const timer = window.setTimeout(() => select((index + 1) % slides.length), 5500);
    return () => window.clearTimeout(timer);
  }, [index, inView, reduced, keyboardFocus, slides.length]);

  return <motion.div style={pageMotionStyle} className={styles.content}>
    <motion.section style={{ ...heroMotionStyle, backgroundColor: "var(--navy-900)" }} ref={ref} className={styles.hero} data-nav-theme="dark" aria-labelledby="news-title">
    {slides.map((slide, i) => <picture key={slide.href} className={styles.heroFrame}>
      {slide.portraitImage && <source media="(max-width: 768px) and (orientation: portrait)" sizes="100vw"
        srcSet={getImageProps({ src: slide.portraitImage, alt: "", fill: true, sizes: "100vw" }).props.srcSet} />}
      <Image src={slide.image} alt="" fill sizes="100vw" priority={i === 0}
        className={styles.heroPhoto} data-portrait={slide.kind === "Award" || undefined} data-active={i === index} />
    </picture>)}
    <div className={styles.heroShade} data-radio={current.kind === "Community radio" || undefined} />
    <div className={styles.heroBody}
      onFocus={event => setKeyboardFocus(event.target.matches(":focus-visible"))}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false); }}>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Media and News" }]} />
      <h1 id="news-title" className={styles.masthead}>Media and News</h1>
      <h2 className={styles.headline}><Link href={current.href!}><span key={current.title}>{current.title}</span></Link></h2>
      <div className={styles.featureBar}>
        <div className={styles.featureMeta}>
          <span className={styles.eyebrow}>{current.kind} · {current.source}</span>
          <Link className={styles.readFeature} href={current.href!}>Explore story <ArrowUpRight aria-hidden size={16} /></Link>
        </div>
        <div role="group" aria-label="Featured stories" className={styles.filmstrip}>
          <button aria-label="Previous feature" className={styles.arrow} onClick={() => select((index + slides.length - 1) % slides.length)}><ChevronLeft /></button>
          {slides.map((slide,i) => <button key={slide.href} className={styles.thumb} aria-label={slide.title}
            aria-pressed={i === index} onClick={() => select(i)}><Image src={slide.image} alt="" fill sizes="72px" /></button>)}
          <button aria-label="Next feature" className={styles.arrow} onClick={() => select((index + 1) % slides.length)}><ChevronRight /></button>
        </div>
      </div>
    </div>
    </motion.section>
    <DetailStickyBreadcrumb
      currentTitle="Media and News"
      parentLabel="About Narayana Health"
      parentHref="/about-us"
      siblingPages={[
        { label: "About Narayana Health", href: "/about-us", description: "Timeline, overview & accreditations" },
        { label: "This week at Narayana", href: "#latest", description: "Latest weekly stories" },
        { label: "Web series", href: "#web-series", description: "Watch short films on the portal" },
        { label: "Explore media", href: "#explore-media", description: "Browse by content or location" },
        ...HEALTH_LIBRARY_SIBLING_PAGES,
      ]}
      motionKey="news-media-sticky-breadcrumb"
    />
    {children}
  </motion.div>;
}
