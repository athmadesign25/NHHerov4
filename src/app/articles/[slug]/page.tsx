"use client";

import { warmClinicalImage } from "@/lib/clinicalCardImage";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import Link from "next/link";
import { specialityBookingEntry } from "@/features/search/specialityBookingEntry";
import { motion, useMotionValue, useTransform } from "framer-motion";
import {
  Link as LinkIcon,
  Check,
  UserCheck,
  Share2,
  Video,
  HeartPulse,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Breadcrumbs from "@/features/clinical-library/components/ui/Breadcrumbs";
import DetailStickyBreadcrumb from "@/features/clinical-library/components/ui/DetailStickyBreadcrumb";
import RollingNumber from "@/components/ui/RollingNumber";
import TextSweepEffect from "@/features/clinical-library/components/ui/TextSweepEffect";
import { useHeroShrink } from "@/features/clinical-library/lib/useHeroShrink";
import { normalizeHeroMetricValue } from "@/lib/heroMetrics";
import { getArticleDetailData, ArticleDetailData, ArticleItem, ARTICLES_DIRECTORY_DATA } from "@/data/articlesDirectoryData";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import MoreFromOurBlogCarousel from "@/components/blog/MoreFromOurBlogCarousel";
import BlogLanguageChanger from "@/components/blog/BlogLanguageChanger";
import BlogCtaBanner from "@/features/clinical-library/components/blog/BlogCtaBanner";
import {
  ClinicalSummaryBanner,
  ClinicalEditorialFigures,
} from "@/features/clinical-library/components/ui/ClinicalReviewedBySection";
import { NearbySpecialistsCarousel } from "@/components/ui/NearbyClinicalCarousels";
import ShareWidget from "@/components/ui/ShareWidget";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import ClinicalAtAGlanceCard from "@/components/ui/ClinicalAtAGlanceCard";
import MedicallyReviewedBand from "@/features/clinical-library/components/ui/MedicallyReviewedBand";
import { DetailBulletList, DetailSimpleFactsRow } from "@/components/ui/DetailReadingBlocks";
import styles from "./ArticleDetail.module.css";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function ArticleDetailPage({ params }: PageProps) {
  const { slug } = React.use(params);
  const detail: ArticleDetailData = getArticleDetailData(slug);

  const isDoctorAuthor = detail.author && detail.author.startsWith("Dr.");
  const reviewerDoctor = isDoctorAuthor
    ? {
        name: detail.author,
        articleSlug: detail.slug,
        designation: detail.authorRole || "Senior Consultant & Clinical Specialist",
        specialty: detail.category,
        image: detail.author === "Dr. Devi Prasad Shetty"
          ? "/Dr.Devi Shetty.png"
          : (detail.authorAvatar || "/doctor_patient.png"),
        reviewDate: "November 2026",
      }
    : {
        name: detail.doctors?.[0]?.name || "Dr. Devi Prasad Shetty",
        designation: detail.doctors?.[0]?.designation || "Senior Consultant & Clinical Lead",
        specialty: detail.doctors?.[0]?.speciality || detail.category || "Cardiac Surgery",
        image: (detail.doctors?.[0]?.name === "Dr. Devi Prasad Shetty" || !detail.doctors?.[0]?.image)
          ? "/Dr.Devi Shetty.png"
          : detail.doctors[0].image,
        reviewDate: "November 2026",
      };

  const [activeSection, setActiveSection] = useState<string>("overview");
  const [copyToast, setCopyToast] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Signature CoE / Procedure Hero Inset & smooth scroll shrink
  const { containerRef: heroShrinkRef, wrapperStyle: heroWrapperStyle, heroMotionStyle, pageMotionStyle } =
    useHeroShrink("detail");

  const statsList = [
    { value: "100%", label: "Doctor Authored" },
    { value: "40+", label: "Specialities" },
    { value: normalizeHeroMetricValue(detail.readTime, "time", "5 Min"), label: "Estimated Reading" },
    { value: normalizeHeroMetricValue(detail.publishedDate, "year", "2026"), label: "Medical Review" },
  ];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const moreNhTrackRef = React.useRef<HTMLDivElement>(null);

  const handleMoreNhScroll = (direction: -1 | 1) => {
    const track = moreNhTrackRef.current;
    if (!track) return;
    const scrollAmount = Math.max(track.clientWidth * 0.75, 280);
    track.scrollBy({ left: direction * scrollAmount, behavior: "smooth" });
  };

  // Curated articles for "More from Narayana Health" carousel
  const inArticleMorePosts = React.useMemo(() => {
    const preferredSlugs = [
      "cough-syrup-for-kids-parents-guide",
      "what-indias-nfhs-6-survey-reveals",
      "sugar-free-sweets-for-diabetics",
      "impact-of-air-pollution-on-heart-health",
      "can-stroke-symptoms-disappear-within-minutes",
      "chikungunya-joint-pain-why-it-lasts",
    ];

    const matched = preferredSlugs
      .filter((s) => s !== detail.slug)
      .map((s) => ARTICLES_DIRECTORY_DATA.find((a) => a.slug === s))
      .filter(Boolean) as ArticleItem[];

    const remaining = ARTICLES_DIRECTORY_DATA.filter(
      (a) => a.slug !== detail.slug && !matched.some((m) => m.slug === a.slug)
    );
    return [...matched, ...remaining].slice(0, 6);
  }, [detail.slug]);

  useEffect(() => {
    let ticking = false;

    const syncActiveSection = () => {
      const scrollPos = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      setIsScrolled(scrollPos > 300);

      const scrollBottom = window.innerHeight + scrollPos;
      const docHeight = document.documentElement.scrollHeight;
      if (scrollBottom >= docHeight - 80 && detail.toc.length > 0) {
        const lastId = detail.toc[detail.toc.length - 1].id;
        setActiveSection((prev) => (prev !== lastId ? lastId : prev));
        return;
      }

      const triggerY = 160;
      let matchedId = detail.toc[0]?.id || "overview";

      for (const item of detail.toc) {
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
  }, [detail.toc]);

  // Keep the active link visible in the TOC rail as user scrolls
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

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopyToast(true);
      setTimeout(() => setCopyToast(false), 2500);
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: detail.title,
          text: detail.summary,
          url: window.location.href,
        });
      } catch {
        // User dismissed
      }
    } else if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
      setCopyToast(true);
      setTimeout(() => setCopyToast(false), 2400);
    }
  };

  return (
    <motion.div
      className={styles.detailPageContainer}
      style={pageMotionStyle}
    >
      {/* ─── DETAIL HERO (MATCHING PROCEDURE DETAIL ARCHITECTURE WITH IMAGE CANVAS) ───── */}
      <div ref={heroShrinkRef} data-nav-theme="light" style={heroWrapperStyle}>
        <motion.section
          className={`${styles.detailHero} ${styles.detailHeroV2}`}
          data-nav-theme="dark"
          style={heroMotionStyle}
        >
          <ClinicalHeroBackdrop src={warmClinicalImage(detail.heroImage, "hero")} />

          <div className={styles.heroInner}>
            <div className={styles.heroSplitLayout}>
              <div className={styles.heroContent}>
                {/* Top Utility Row */}
                <div className={styles.topUtilityRow}>
                  <div className={styles.heroBreadcrumbs}>
                    <Breadcrumbs
                      items={[
                        { label: "Home", href: "/" },
                        { label: "Blog", href: "/blog" },
                        { label: detail.title },
                      ]}
                      theme="dark"
                    />
                  </div>

                  <BlogLanguageChanger theme="dark" />
                </div>

                <h1 className={styles.heroTitle}>
                  <TextSweepEffect words={[detail.title]} sweepMs={1200} delayMs={80} finalColor="var(--dyn-heading, #FFFFFF)" />
                </h1>

                {/* Author Attribution */}
                <div className={styles.heroAuthorRow}>
                  <div className={styles.heroAuthorAvatarWrap}>
                    <Image
                      src={detail.authorAvatar}
                      alt={detail.author}
                      fill
                      sizes="42px"
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <div className={styles.heroAuthorInfo}>
                    <span className={styles.heroAuthorName}>{detail.author}</span>
                    <span className={styles.heroAuthorRole}>{detail.authorRole}</span>
                  </div>
                </div>

                {/* Subtext */}
                {detail.summary && (
                  <p className={styles.heroDesc}>
                    {detail.summary}
                  </p>
                )}

                {/* Actions: Consult Specialist + Share */}
                <div className={styles.heroActionsRow}>
                  <Link
                    href={specialityBookingEntry(detail.categorySlug)}
                    className={styles.heroButton}
                  >
                    Book Consultation
                  </Link>

                  <button
                    type="button"
                    onClick={handleShare}
                    className={styles.heroShareBtn}
                  >
                    <Share2 size={15} />
                    <span>{copyToast ? "Link Copied!" : "Share Article"}</span>
                  </button>
                </div>

                {/* Desktop Horizontal Stats Grid (> 1100px) */}
                <div className={styles.desktopStatsContainer}>
                  <div data-hero-stats className={styles.desktopStatsGrid}>
                    {statsList.map((stat, i) => (
                      <div className={styles.desktopMetricItem} key={i}>
                        <div className={styles.desktopMetricInner}>
                          <div className={styles.desktopMetricValue}>
                            <RollingNumber value={stat.value} delay={0.15 + i * 0.08} duration={1.2} />
                          </div>
                          <div className={styles.desktopMetricLabel}>
                            {stat.label}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Responsive mweb side panel & auto-scrolling ticker (<= 1100px) */}
              <div className={styles.heroSidePanelWrap}>
                <div className={styles.statsGlassContainer}>
                  <div className={styles.mobileTickerContainer}>
                    <div className={styles.mobileTickerTrack}>
                      {[1, 2].map((setNum) => (
                        <div
                          key={setNum}
                          data-hero-stats
                          className={styles.mobileTickerGroup}
                          aria-hidden={setNum === 2 ? "true" : undefined}
                        >
                          {statsList.map((stat, i) => (
                            <div className={styles.metricItem} key={`ticker-${setNum}-${i}`}>
                              <div className={styles.metricItemInner}>
                                <div className={styles.metricValue}>
                                  <RollingNumber value={stat.value} delay={0.15 + i * 0.08} duration={1.2} />
                                </div>
                                <div className={styles.metricLabel}>
                                  {stat.label}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.section>
      </div>

      <DetailStickyBreadcrumb
        currentTitle={detail.title}
        parentLabel="Blog"
        parentHref="/blog"
        motionKey={`blog-sticky-breadcrumb-${detail.slug}`}
      />

      {/* ─── MAIN CONTENT BODY ─────────────────────────────────────────────────── */}
      <div
        className={`${styles.readingExperienceWrapper} ${styles.readingExperienceWrapperV2}`}
      >
        <main className={styles.mainLayoutContainer}>
          {/* Full-width Clinical Pathway Banner positioned above the Two-Column Index (Web only) */}
          <ClinicalAtAGlanceCard
            bookingHref="/book-an-appointment"
            theme="dynamic"
          />

          <div className={styles.twoColumnGrid}>
            {/* Sticky Table of Contents Sidebar */}
            <aside className={styles.stickySidebar}>
              <div className={styles.tocSectionSelector}>
                <div className={styles.tocEyebrow}>
                  <span>On This Page</span>
                </div>
                <nav className={styles.tocNavRail} aria-label="Table of contents">
                  <ul className={styles.tocList}>
                    {detail.toc.map((item) => {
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

              {/* Mobile Persistent Share Pill inside sticky header */}
              <button
                type="button"
                className={styles.mobileStickyShareBtn}
                onClick={handleShare}
                aria-label="Share this article"
              >
                <Share2 size={13} />
                <span>Share</span>
              </button>

              {/* Standardized Share widget */}
              <ShareWidget shareTitle={detail.title} />

              {/* 24×7 Care Helpline Contact Companion (Below Share on Index Side) */}
              <ContactCareSidebarCard theme="dynamic" />

              {/* Compact On-Demand Feedback Widget */}
              <GuideFeedbackWidget guideType="article" theme="dynamic" />
            </aside>

            {/* Reading Content Focus Canvas */}
            <article className={styles.articleContent}>
              {/* SECTION: Overview & 4-5 Line Clinical Summary */}
              <section id="overview" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>Overview &amp; Clinical Background</h2>
                <ClinicalSummaryBanner
                  eyebrow={`${detail.category} · Article Summary`}
                  summary={`${detail.summary} ${detail.overview}`}
                  reviewerName={reviewerDoctor.name}
                  theme="dynamic"
                />
                <DetailSimpleFactsRow items={[
                  { label: "Topic", value: detail.category },
                  { label: "Published", value: detail.publishedDate },
                  { label: "Reading time", value: detail.readTime },
                ]} />
                <ClinicalEditorialFigures
                  items={[
                    {
                      src: warmClinicalImage(detail.heroImage, "hero") || "/images/procedures/procedure_surgery.png",
                      alt: `${detail.title} clinical illustration`,
                      caption: `Clinical Perspective · ${detail.category} Care at Narayana Health`,
                    },
                    {
                      src: "/images/procedures/procedure_mri.png",
                      alt: `${detail.category} diagnostic screening`,
                      caption: `Evidence-Based Screening & Early Preventive Diagnostics`,
                    },
                  ]}
                />
              </section>

              {/* SECTION: Key Takeaways (Clean unboxed editorial bullet points) */}
              <section id="key-takeaways" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>Doctor&apos;s Key Takeaways</h2>
                <p className={styles.leadParagraph}>
                  Essential medical advice summarized by our clinical panel for everyday health management:
                </p>
                <DetailBulletList items={detail.keyTakeaways} marginTop="sm" />
              </section>

              {/* SECTION: In-Depth Sections (Continuous numbered editorial blocks) */}
              {detail.sections.map((sec, idx) => (
                <section key={idx} id={`section-${idx + 1}`} className={styles.sectionBlock}>
                  <h2 className={styles.mainSectionTitle}>
                    <span className={styles.stepBadge}>0{idx + 1}</span>
                    <span>{sec.heading.replace(/^\d+\.\s*/, "")}</span>
                  </h2>
                  <p className={styles.bodyParagraph}>
                    {sec.body}
                  </p>
                </section>
              ))}

              {/* SECTION: Consult Specialists Carousel (Modular & Softened Gradient) */}
              <NearbySpecialistsCarousel
                id="specialists"
                title={`Consult Leading ${detail.category} Specialists`}
                subtitle="Connect in-person or via video consultation with Narayana Health senior consultants:"
                doctors={detail.doctors}
                specialityFilter={detail.categorySlug}
                actionLabel="Book"
              />

              {/* Mobile-Only Community Share & 24×7 Care Helpline Companion */}
              <div className={styles.mobilePreFaqCompanion}>
                <ShareWidget shareTitle={detail.title} />
                <div className={styles.mobilePreFaqDivider} aria-hidden />
                <ContactCareSidebarCard theme="dynamic" />
              </div>

              {/* SECTION: More from Narayana Health (Signature NH Cards: Full Image + Scrim + Text Overlay) */}
              <section id="more-from-nh" className={styles.moreFromNhSection}>
                <div className={styles.moreFromNhHeaderRow}>
                  <div className={styles.moreFromNhHeaderTextCol}>
                    <h2 className={styles.moreFromNhTitle}>More from Narayana Health</h2>
                    <p className={styles.moreFromNhSubtitle}>
                      Explore specialized clinical departments, patient guides, and healthcare programs:
                    </p>
                  </div>

                  <div className={styles.arrowsGroup}>
                    <button
                      type="button"
                      className={styles.navArrowBtn}
                      onClick={() => handleMoreNhScroll(-1)}
                      aria-label="Previous articles"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      className={styles.navArrowBtn}
                      onClick={() => handleMoreNhScroll(1)}
                      aria-label="Next articles"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
                <div ref={moreNhTrackRef} className={styles.moreFromNhGrid}>
                  {inArticleMorePosts.map((art) => (
                    <Link
                      key={art.id}
                      href={`/blog/${art.slug}`}
                      className={styles.moreFromNhCard}
                    >
                      <Image
                        src={warmClinicalImage(art.image || "/images/articles/sugar_free_sweets_diwali.jpg", "card")}
                        alt={art.title}
                        fill
                        sizes="(max-width: 640px) 80vw, (max-width: 960px) 45vw, 300px"
                        className={styles.moreFromNhBgImage}
                      />
                      <div className={styles.moreFromNhScrim} />
                      <div className={styles.moreFromNhTextWrap}>
                        <span className={styles.moreFromNhCategory}>{art.category}</span>
                        <div className={styles.moreFromNhTitleRow}>
                          <h3 className={styles.moreFromNhItemTitle}>{art.title}</h3>
                        </div>
                        <div className={styles.moreFromNhMetaRow}>
                          <div className={styles.moreFromNhAuthorRow}>
                            <span className={styles.moreFromNhAuthorBadge}>NH</span>
                            <span className={styles.moreFromNhAuthorName}>{art.author || "Narayana Health"}</span>
                          </div>
                          <span className={styles.moreFromNhDate}>{art.publishedDate}</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>

              {/* SECTION: Related Articles Anchor */}
              <div id="related" />
            </article>
          </div>

          {/* Medically Reviewed by Verified Clinical Panel Band */}
          <MedicallyReviewedBand
            id="medically-reviewed-by"
            theme="light"
            fluid
            specialityName={detail.category}
            reviewer={reviewerDoctor}
          />
        </main>
      </div>

      {/* FULL-WIDTH SECTION: More from Our Blog (Cards in Our Procedure Style + Controls) */}
      <MoreFromOurBlogCarousel
        articles={detail.relatedArticles}
        title="More from Our Blog"
        subtitle="Explore more doctor-curated guides, symptom breakthroughs, and evidence-based clinical insights"
      />

      {/* ─── PRE-FOOTER CTA CARD BANNER (UNIVERSAL DESIGN TOKEN) ─────── */}
      <BlogCtaBanner noPaddingTop />

      {/* Unified Clinical FAB (Book Consultation, Contact Support, Ask Pulse) */}
      <ClinicalFloatingSideActions
        consultHref={`/doctors?speciality=${encodeURIComponent(detail.categorySlug || detail.category)}`}
        consultLabel={"Book\nOPD"}
        conditionTitle={detail.title}
        pulseQuery={`I want to learn more about "${detail.title}": clinical advice, diagnosis, and treatment options.`}
        isScrolled={isScrolled}
      />
    </motion.div>
  );
}
