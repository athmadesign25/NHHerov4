"use client";

import { useEffect, useRef, useState } from "react";
import styles from "@/app/articles/[slug]/ArticleDetail.module.css";

interface SectionLink { id: string; label: string }

/** The reading rail shared by articles and emergency newsletters. */
export default function ArticleSectionNavigation({ items }: { items: readonly SectionLink[] }) {
  const [activeSection, setActiveSection] = useState(items[0]?.id ?? "");
  const railRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let frame: number | null = null;
    const sync = () => {
      frame = null;
      let matched = items[0]?.id ?? "";
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 80) {
        matched = items[items.length - 1]?.id ?? matched;
      } else {
        for (const item of items) {
          const section = document.getElementById(item.id);
          if (section && section.getBoundingClientRect().top <= 160) matched = item.id;
        }
      }
      setActiveSection(matched);
    };
    const onScroll = () => { if (frame === null) frame = requestAnimationFrame(sync); };
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [items]);

  useEffect(() => {
    const rail = railRef.current;
    const link = rail?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!rail || !link) return;
    const bounds = rail.getBoundingClientRect();
    const active = link.getBoundingClientRect();
    if (active.top < bounds.top) rail.scrollTop -= bounds.top - active.top + 10;
    else if (active.bottom > bounds.bottom) rail.scrollTop += active.bottom - bounds.bottom + 10;
  }, [activeSection]);

  return <div className={styles.tocSectionSelector}>
    <div className={styles.tocEyebrow}><span>On This Page</span></div>
    <nav ref={railRef} className={styles.tocNavRail} aria-label="Table of contents">
      <ul className={styles.tocList}>
        {items.map(item => <li key={item.id} className={styles.tocListItem}>
          <a href={`#${item.id}`} aria-current={activeSection === item.id ? "location" : undefined}
            className={`${styles.tocLink} ${activeSection === item.id ? styles.tocLinkActive : ""}`}
            onClick={event => {
              const target = document.getElementById(item.id);
              if (!target) return;
              event.preventDefault();
              const offset = innerWidth <= 960 ? 112 : 88;
              const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
              window.scrollTo({ top: target.getBoundingClientRect().top + scrollY - offset, behavior: reduced ? "instant" : "smooth" });
              setActiveSection(item.id);
            }}>
            <span className={styles.tocIndicatorMarker} aria-hidden="true" />
            <span className={styles.tocLinkLabel}>{item.label}</span>
          </a>
        </li>)}
      </ul>
    </nav>
  </div>;
}
