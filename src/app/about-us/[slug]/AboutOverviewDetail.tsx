"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, Share2 } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import HeroParameters from "@/components/ui/HeroParameters";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import ClinicalAtAGlanceCard from "@/components/ui/ClinicalAtAGlanceCard";
import ShareWidget from "@/components/ui/ShareWidget";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import { ClinicalSummaryBanner } from "@/components/ui/ClinicalReviewedBySection";
import {
  DetailBulletList,
  DetailNumberedSteps,
  DetailSimpleFactsRow,
} from "@/components/ui/DetailReadingBlocks";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import BlogLanguageChanger from "@/components/blog/BlogLanguageChanger";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { clinicalCardImage } from "@/lib/clinicalCardImage";
import { useHeroShrink } from "@/lib/useHeroShrink";
import { duration, ease } from "@/lib/motion";
import type { AboutOverviewStory } from "@/data/aboutUsData";
import styles from "./AboutOverviewDetail.module.css";

interface AboutOverviewDetailProps {
  story: AboutOverviewStory;
  relatedStories: AboutOverviewStory[];
}

const TOC_ITEMS = [
  { id: "overview", label: "Overview & Context" },
  { id: "highlights", label: "Key Clinical Highlights" },
  { id: "pillars", label: "Institutional Approach" },
  { id: "related", label: "More from Overview" },
];

export default function AboutOverviewDetail({ story, relatedStories }: AboutOverviewDetailProps) {
  const [activeSection, setActiveSection] = useState<string>("overview");
  const [copyToast, setCopyToast] = useState(false);

  const { containerRef: heroShrinkRef, wrapperStyle: heroWrapperStyle, heroMotionStyle, pageMotionStyle } =
    useHeroShrink("detail");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [story.slug]);

  useEffect(() => {
    let ticking = false;

    const syncActiveSection = () => {
      const scrollPos = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      const scrollBottom = window.innerHeight + scrollPos;
      const docHeight = document.documentElement.scrollHeight;

      if (scrollBottom >= docHeight - 80) {
        const lastId = TOC_ITEMS[TOC_ITEMS.length - 1].id;
        setActiveSection((prev) => (prev !== lastId ? lastId : prev));
        return;
      }

      const triggerY = 160;
      let matchedId = TOC_ITEMS[0].id;
      for (const item of TOC_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= triggerY) {
          matchedId = item.id;
        }
      }
      setActiveSection((prev) => (prev !== matchedId ? matchedId : prev));
    };

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          syncActiveSection();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    syncActiveSection();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [story.slug]);

  useEffect(() => {
    if (!activeSection) return;
    const navRail = document.querySelector(`.${styles.tocNavRail}`);
    const activeLink = navRail?.querySelector(`.${styles.tocLinkActive}`) as HTMLElement | null;
    if (navRail && activeLink) {
      const railRect = navRail.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      if (linkRect.top < railRect.top) {
        navRail.scrollTop -= railRect.top - linkRect.top + 10;
      } else if (linkRect.bottom > railRect.bottom) {
        navRail.scrollTop += linkRect.bottom - railRect.bottom + 10;
      }
    }
  }, [activeSection]);

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: story.title,
          text: story.excerpt,
          url: window.location.href,
        });
        return;
      } catch {
        // User dismissed native share sheet
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
      setCopyToast(true);
      setTimeout(() => setCopyToast(false), 2400);
    }
  };

  const siblingPages = [
    {
      label: "About Narayana Health",
      href: "/about-us",
      description: "Timeline, overview & global accreditations",
    },
    ...relatedStories.map((item) => ({
      label: item.title,
      href: `/about-us/${item.slug}`,
      description: item.category,
    })),
  ];

  return (
    <motion.div className={styles.detailPageContainer} style={pageMotionStyle}>
      {/* ─── DETAIL HERO ─────────────────────────────────────────────────────── */}
      <div ref={heroShrinkRef} data-nav-theme="light" style={heroWrapperStyle}>
        <motion.section
          className={styles.detailHero}
          data-nav-theme="dark"
          style={heroMotionStyle}
        >
          <ClinicalHeroBackdrop src={story.image} alt={story.imageAlt} />

          <div className={styles.heroInner}>
            <div className={styles.heroContent}>
              <div className={styles.topUtilityRow}>
                <motion.div
                  className={styles.heroBreadcrumbs}
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 0.85, y: 0 }}
                  transition={{ duration: duration.slower, ease: ease.out }}
                >
                  <Breadcrumbs
                    items={[
                      { label: "Home", href: "/" },
                      { label: "About Narayana Health", href: "/about-us" },
                      { label: story.title },
                    ]}
                    theme="dark"
                  />
                </motion.div>
              </div>

              <h1 className={styles.heroTitle}>
                <TextSweepEffect
                  words={[story.title]}
                  sweepMs={1200}
                  delayMs={80}
                  finalColor="var(--dyn-heading, var(--white))"
                />
              </h1>

              <motion.p
                className={styles.heroDesc}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: duration.slower, ease: ease.out }}
              >
                {story.excerpt}
              </motion.p>

              <motion.div
                className={styles.heroActionsRow}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: duration.slower, ease: ease.out }}
              >
                <Link href={story.ctaHref} className={styles.heroButton}>
                  {story.ctaLabel}
                </Link>

                <button
                  type="button"
                  onClick={handleShare}
                  className={styles.heroShareBtn}
                >
                  <Share2 size={15} />
                  <span>{copyToast ? "Link Copied!" : "Share Story"}</span>
                </button>

                <BlogLanguageChanger theme="dark" variant="hero" />
              </motion.div>

              <HeroParameters items={story.heroMetrics} />
            </div>
          </div>
        </motion.section>
      </div>

      <DetailStickyBreadcrumb
        currentTitle={story.title}
        parentLabel="About Narayana Health"
        parentHref="/about-us"
        siblingPages={siblingPages}
        showLanguageChanger
        motionKey={`about-overview-sticky-${story.slug}`}
      />

      {/* ─── WHITE EDITORIAL READING CANVAS ─────────────────────────────────── */}
      <div className={styles.readingExperienceWrapper} data-nav-theme="light">
        <main className={styles.mainLayoutContainer}>
          <ClinicalAtAGlanceCard bookingHref="/book-an-appointment" theme="dynamic" />

          <div className={styles.twoColumnGrid}>
            {/* Left Sticky Index Sidebar */}
            <aside className={styles.stickySidebar}>
              <div className={styles.tocSectionSelector}>
                <div className={styles.tocEyebrow}>
                  <Activity size={13} className={styles.tocEyebrowIcon} />
                  <span>On This Page</span>
                </div>
                <nav className={styles.tocNavRail} aria-label="Table of contents">
                  <ul className={styles.tocList}>
                    {TOC_ITEMS.map((item) => {
                      const isActive = activeSection === item.id;
                      return (
                        <li key={item.id} className={styles.tocListItem}>
                          <a
                            href={`#${item.id}`}
                            className={`${styles.tocLink} ${isActive ? styles.tocLinkActive : ""}`}
                            onClick={(e) => {
                              e.preventDefault();
                              const el = document.getElementById(item.id);
                              if (el) {
                                const isMobileView = typeof window !== "undefined" && window.innerWidth <= 960;
                                const yOffset = isMobileView ? -112 : -88;
                                const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
                                window.scrollTo({ top: y, behavior: "smooth" });
                                setActiveSection(item.id);
                              }
                            }}
                          >
                            <span className={styles.tocIndicatorMarker} aria-hidden="true" />
                            <span className={styles.tocLinkLabel}>{item.label}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>

              <ShareWidget shareTitle={story.title} title="Share this story" />
              <ContactCareSidebarCard theme="white" />
              <GuideFeedbackWidget guideType="overview story" theme="white" />
            </aside>

            {/* Right Reading Content Column */}
            <article className={styles.contentColumn}>
              <section id="overview" className={styles.sectionBlock}>
                <h2 className={styles.sectionTitle}>Overview &amp; Institutional Context</h2>
                <ClinicalSummaryBanner
                  eyebrow={`${story.category} · ${story.publishedDate}`}
                  summary={story.excerpt}
                  reviewerName={story.author}
                  theme="white"
                />
                <DetailSimpleFactsRow items={story.keyFacts} />
                {story.bodyParagraphs.map((paragraph, idx) => (
                  <p key={idx} className={styles.bodyParagraph}>
                    {paragraph}
                  </p>
                ))}
              </section>

              <section id="highlights" className={styles.sectionBlock}>
                <h2 className={styles.sectionTitle}>Key Clinical Highlights</h2>
                <p className={styles.bodyParagraph}>
                  Core clinical, operational, and patient-safety milestones anchoring this chapter of Narayana Health&apos;s journey:
                </p>
                <DetailBulletList items={story.highlights} marginTop="none" />
              </section>

              <section id="pillars" className={styles.sectionBlock}>
                <h2 className={styles.sectionTitle}>Institutional Approach &amp; Impact</h2>
                <DetailNumberedSteps
                  steps={story.pillars}
                  headerTitle="How This Model Works in Practice"
                  headerBadge={story.publishedDate}
                />
                <div className={styles.governanceBox}>
                  <h3 className={styles.governanceTitle}>{story.impactCallout.title}</h3>
                  <p className={styles.governanceText}>{story.impactCallout.body}</p>
                </div>
              </section>

              <div className={styles.mobilePreFooterCompanion}>
                <ShareWidget shareTitle={story.title} title="Share this story" />
                <div className={styles.mobilePreFooterDivider} aria-hidden="true" />
                <ContactCareSidebarCard theme="white" />
              </div>

              <section id="related" className={styles.sectionBlock}>
                <h2 className={styles.sectionTitle}>More from Narayana Health Overview</h2>
                <p className={styles.bodyParagraph}>
                  Explore additional clinical breakthroughs, institutional pillars, and digital innovations across the Narayana Health network:
                </p>
                <div className={styles.relatedGrid}>
                  {relatedStories.map((other) => (
                    <Link
                      key={other.id}
                      href={`/about-us/${other.slug}`}
                      className={styles.relatedCard}
                    >
                      <Image
                        src={clinicalCardImage(other.image)}
                        alt={other.imageAlt}
                        fill
                        sizes="(max-width: 768px) 100vw, 380px"
                        className={styles.relatedBgImage}
                      />
                      <div className={styles.relatedCardBody}>
                        <span className={styles.relatedCategory}>{other.category}</span>
                        <h3 className={styles.relatedCardTitle}>{other.title}</h3>
                        <p className={styles.relatedCardDesc}>{other.excerpt}</p>
                        <div className={styles.relatedCardBottom}>
                          <span className={styles.relatedRestingMeta}>{other.readTime}</span>
                          <span className={styles.relatedCtaBtn}>Read more</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            </article>
          </div>
        </main>
      </div>

      <BlogCtaBanner bg="white" eyebrow={null} />

      <ClinicalFloatingSideActions
        consultHref={story.ctaHref}
        conditionTitle={story.title}
        pulseQuery={`Tell me more about ${story.title} at Narayana Health.`}
      />

      {copyToast && (
        <div className={styles.toastNotification} role="status">
          <span>Link copied to clipboard!</span>
        </div>
      )}
    </motion.div>
  );
}
