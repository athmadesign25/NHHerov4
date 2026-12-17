"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ChevronDown, List, Play } from "lucide-react";
import { useHeroShrink } from "@/features/clinical-library/lib/useHeroShrink";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import DetailReadingHero from "@/components/ui/DetailReadingHero";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import ShareWidget from "@/components/ui/ShareWidget";
import reading from "@/app/procedures/[slug]/ProcedureDetail.module.css";
import styles from "./Reading.module.css";

interface ReaderProps {
  collection?: { label: string; href: string };
  title: string;
  shortTitle: string;
  summary: string;
  image: string;
  mobile?: string;
  alt: string;
  bookingHref?: string;
  byline?: ReactNode;
  videoSrc?: string;
  heroClassName?: string;
  heroActions?: ReactNode;
  children: ReactNode;
}

export default function InsightReader({ collection, title, shortTitle, summary, image, mobile, alt, bookingHref, byline, videoSrc, heroClassName, heroActions, children }: ReaderProps) {
  const { containerRef, wrapperStyle, heroMotionStyle, pageMotionStyle } = useHeroShrink("detail");
  return (
    <motion.div className={reading.detailPageContainer} style={pageMotionStyle}>
      <div ref={containerRef} className={heroClassName} style={wrapperStyle} data-nav-theme="light">
        <DetailReadingHero style={heroMotionStyle} warmPhoto rightFocal image={image} mobileImage={mobile} imageAlt={alt}
          ancestors={[{ label: "Insights", href: "/insights" }]} parent={collection ?? { label: "Journals", href: "/insights/journals" }}
          title={title} currentLabel={shortTitle} introduction={summary} byline={byline}
          videoSrc={videoSrc} secondaryAction={heroActions}
          primaryAction={bookingHref ? { label: "Book Consultation", href: bookingHref } : undefined} />
      </div>
      <DetailStickyBreadcrumb currentTitle={shortTitle} parentLabel={collection?.label ?? "Clinical Journals"} parentHref={collection?.href ?? "/insights/journals"} motionKey={shortTitle} />
      {children}
    </motion.div>
  );
}

export function InsightIndex({ sections, title }: { sections: { id: string; label: string }[]; title: string }) {
  const [active, setActive] = useState(sections[0].id);
  const rail = useRef<HTMLElement>(null);
  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id));
    let frame = 0;
    function measure() {
      frame = 0;
      const threshold = window.innerWidth <= 1024 ? 208 : 164;
      const current = targets.findLast(element => element && element.getBoundingClientRect().top <= threshold);
      setActive(current?.id ?? sections[0].id);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);

  useEffect(() => {
    const nav = rail.current;
    const link = nav?.querySelector<HTMLElement>("[aria-current]");
    if (!nav || !link) return;
    const bounds = nav.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    if (item.top < bounds.top) nav.scrollTop += item.top - bounds.top;
    if (item.bottom > bounds.bottom) nav.scrollTop += item.bottom - bounds.bottom;
  }, [active]);

  return (
    <>
      <aside className={reading.stickySidebar}>
        <div className={reading.tocSectionSelector}>
          <div className={reading.tocEyebrow}>On this page</div>
          <nav className={reading.tocNavRail} ref={rail} aria-label="On this page" data-lenis-prevent>
            <ul className={reading.tocList}>
              {sections.map(({ id, label }) => (
                <li key={id} className={reading.tocListItem}>
                  <a href={`#${id}`} aria-current={active === id ? "location" : undefined}
                    className={`${reading.tocLink} ${active === id ? reading.tocLinkActive : ""}`}>
                    <span className={reading.tocIndicatorMarker} aria-hidden="true" />
                    <span className={reading.tocLinkLabel}>{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <ShareWidget shareTitle={title} />
        <ContactCareSidebarCard theme="dynamic" />
      </aside>
      <label className={styles.mobileIndex}>
        <List size={18} aria-hidden="true" />
        <select aria-label="On this page" value={active} onChange={event => {
          const id = event.target.value;
          window.history.pushState(null, "", `#${id}`);
          document.getElementById(id)?.scrollIntoView();
        }}>
          {sections.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
        </select>
        <ChevronDown size={18} aria-hidden="true" />
      </label>
    </>
  );
}

export function ExpertVideo({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  if (playing) return <iframe className={styles.video} title={title} allow="autoplay; fullscreen; picture-in-picture"
    src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`} allowFullScreen />;
  return <button type="button" className={styles.watch} aria-label={`Watch ${title}`} onClick={() => setPlaying(true)}>
    <Play size={16} fill="currentColor" aria-hidden="true" /> Watch explanation
  </button>;
}
