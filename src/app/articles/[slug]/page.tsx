"use client";

import { warmClinicalImage } from "@/lib/clinicalCardImage";
import React, { useState, useEffect } from "react";
import ArticleByline from "@/components/ui/ArticleByline";
import { getMedhaImages } from "@/data/medhaLibraryImages";
import ProcedureInfographic from "@/components/ui/ProcedureInfographic";
import DetailReadingHero from "@/components/ui/DetailReadingHero";
import { specialityBookingEntry } from "@/features/search/specialityBookingEntry";
import { motion, useMotionValue, useTransform } from "framer-motion";
import {
  Link as LinkIcon,
  Check,
  UserCheck,
  Share2,
  Video,
  HeartPulse,
} from "lucide-react";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import { useHeroShrink } from "@/lib/useHeroShrink";
import { normalizeHeroMetricValue } from "@/lib/heroMetrics";
import { getArticleDetailData, ArticleDetailData } from "@/data/articlesDirectoryData";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import MoreFromOurBlogCarousel from "@/components/blog/MoreFromOurBlogCarousel";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import {
  ClinicalSummaryBanner,
  ClinicalEditorialFigures,
} from "@/features/clinical-library/components/ui/ClinicalReviewedBySection";
import {
  ClinicalCardCarousel,
  NearbySpecialistsCarousel,
} from "@/components/ui/NearbyClinicalCarousels";
import LibraryPhotoCard, { CardAuthor } from "@/components/ui/LibraryPhotoCard";
import { buildCardHoverReading } from "@/components/ui/CardTitleText";
import ShareWidget from "@/components/ui/ShareWidget";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import ClinicalAtAGlanceCard from "@/components/ui/ClinicalAtAGlanceCard";
import MedicallyReviewedBand from "@/components/ui/MedicallyReviewedBand";
import { DetailParagraph, DetailBulletList, DetailSimpleFactsRow } from "@/components/ui/DetailReadingBlocks";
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
      hospital: detail.doctors?.[0]?.hospital || "Narayana Health City, Bengaluru",
      qualifications: "MBBS, MS, MCh",
      experience: detail.doctors?.[0]?.experience || "20+ years of experience",
      image: detail.author === "Dr. Devi Prasad Shetty"
        ? "/Dr.Devi Shetty.png"
        : (detail.authorAvatar || "/doctor_patient.png"),
      reviewDate: "15 November 2026",
    }
    : {
      name: detail.doctors?.[0]?.name || "Dr. Devi Prasad Shetty",
      designation: detail.doctors?.[0]?.designation || "Senior Consultant & Clinical Lead",
      specialty: detail.doctors?.[0]?.speciality || detail.category || "Cardiac Surgery",
      hospital: detail.doctors?.[0]?.hospital || "Narayana Health City, Bengaluru",
      qualifications: "MBBS, MD, DM",
      experience: detail.doctors?.[0]?.experience || "15+ years of experience",
      image: (detail.doctors?.[0]?.name === "Dr. Devi Prasad Shetty" || !detail.doctors?.[0]?.image)
        ? "/Dr.Devi Shetty.png"
        : detail.doctors[0].image,
      reviewDate: "15 November 2026",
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

  const media = getMedhaImages("blog", detail.slug);

  return (
    <motion.div
      className={styles.detailPageContainer}
      style={pageMotionStyle}
    >
      {/* ─── DETAIL HERO (MATCHING PROCEDURE DETAIL ARCHITECTURE WITH IMAGE CANVAS) ───── */}
      <div ref={heroShrinkRef} data-nav-theme="light" style={heroWrapperStyle}>
        <DetailReadingHero
          style={heroMotionStyle}
          image={warmClinicalImage(detail.heroImage, "hero")}
          imageAlt={detail.heroCaption}
          /* Every blog hero is a warm NH-palette photo, including the ones kept outside the clinical library. */
          warmPhoto
          parent={{ label: "Blog", href: "/blog" }}
          title={detail.title}
          introduction={detail.summary}
          primaryAction={{ label: "Book Consultation", href: `/doctors?speciality=${encodeURIComponent(detail.categorySlug)}` }}
          byline={<ArticleByline author={{ name: detail.author, role: detail.authorRole, avatar: detail.authorAvatar }} />}
          secondaryAction={
            <button
              type="button"
              onClick={handleShare}
              className={styles.heroShareBtn}
            >
              <Share2 size={15} />
              <span>{copyToast ? "Link Copied!" : "Share Article"}</span>
            </button>
          }
          languageSwitcher
          metrics={statsList}
        />
      </div>

      <DetailStickyBreadcrumb
        currentTitle={detail.title}
        parentLabel="Blog"
        parentHref="/blog"
        showLanguageChanger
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
                  items={media?.figures ?? [
                    {
                      src: warmClinicalImage(detail.heroImage, "hero"),
                      alt: detail.heroCaption ?? `${detail.title} clinical illustration`,
                      caption: detail.heroCaption ?? `Clinical Perspective · ${detail.category} Care at Narayana Health`,
                    },
                    ...(detail.figureImage ? [{
                      src: detail.figureImage,
                      alt: detail.figureCaption ?? `${detail.category} diagnostic screening`,
                      caption: detail.figureCaption ?? `Evidence-Based Screening & Early Preventive Diagnostics`,
                    }] : []),
                  ]}
                />
              </section>

              {/* SECTION: Key Takeaways (Clean unboxed editorial bullet points) */}
              <section id="key-takeaways" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>Doctor&apos;s Key Takeaways</h2>
                <DetailParagraph spaceAfter>
                  Essential medical advice summarized by our clinical panel for everyday health management:
                </DetailParagraph>
                <DetailBulletList items={detail.keyTakeaways} marginTop="sm" />
                <ProcedureInfographic image={media?.panels["key-takeaways"]} />
              </section>

              {/* SECTION: In-Depth Sections (Continuous numbered editorial blocks) */}
              {detail.sections.map((sec, idx) => (
                <section key={idx} id={`section-${idx + 1}`} className={styles.sectionBlock}>
                  <h2 className={styles.mainSectionTitle}>
                    <span className={styles.stepBadge}>0{idx + 1}</span>
                    <span>{sec.heading.replace(/^\d+\.\s*/, "")}</span>
                  </h2>
                  <DetailParagraph spaceAfter>
                    {sec.body}
                  </DetailParagraph>
                  <ProcedureInfographic image={media?.panels[`section-${idx + 1}`]} />
                </section>
              ))}

              {/* SECTION: Consult Specialists Carousel (Modular & Softened Gradient) */}
              <NearbySpecialistsCarousel
                id="specialists"
                title={`Consult Leading ${detail.category} Specialists`}
                subtitle="Connect in-person or via video consultation with Narayana Health senior consultants:"
                doctors={detail.doctors}
                specialityFilter={detail.categorySlug}
                viewAllHref={specialityBookingEntry(detail.categorySlug)}
                actionLabel="Book"
              />

              {/* SECTION: Similar Blogs from the Same Department (2-Column Inline Carousel) */}
              {detail.sameDepartmentArticles.length > 0 && (
                <ClinicalCardCarousel
                  id="similar-department-blogs"
                  title={`Similar Blogs from ${detail.departmentLabel}`}
                  subtitle={`Explore more doctor-reviewed articles and patient guides from our ${detail.departmentLabel} department:`}
                  itemLabel="articles"
                  directoryLink={{ href: "/blog", label: "View all blogs" }}
                >
                  {detail.sameDepartmentArticles.map((article) => (
                    <LibraryPhotoCard
                      key={article.id}
                      placement="compact"
                      heading="h3"
                      title={article.title}
                      category={article.category}
                      image={article.cardImage ?? warmClinicalImage(article.image, "card")}
                      description={buildCardHoverReading([
                        article.overview,
                        article.summary,
                        article.sections?.[0]?.body,
                      ])}
                      metadata={
                        <>
                          <CardAuthor name={article.author} avatar={article.authorAvatar} />
                          <span>{article.publishedDate}</span>
                        </>
                      }
                      primary={{ href: `/blog/${article.slug}`, label: "Read more" }}
                    />
                  ))}
                </ClinicalCardCarousel>
              )}

              {/* Mobile-Only Community Share & 24×7 Care Helpline Companion */}
              <div className={styles.mobilePreFaqCompanion}>
                <ShareWidget shareTitle={detail.title} />
                <div className={styles.mobilePreFaqDivider} aria-hidden />
                <ContactCareSidebarCard theme="dynamic" />
              </div>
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

      {/* FULL-WIDTH SECTION: More from Our Blog (All-Department Discovery Carousel) */}
      <div id="related">
        <MoreFromOurBlogCarousel
          articles={detail.relatedArticles}
          title="More from Our Blog"
          subtitle="Explore more doctor-curated guides, symptom breakthroughs, and evidence-based clinical insights"
        />
      </div>

      {/* ─── PRE-FOOTER CTA CARD BANNER (UNIVERSAL DESIGN TOKEN) ─────── */}
      <BlogCtaBanner noPaddingTop />

      {/* Unified Clinical FAB (Find a Doctor, Second Opinion, Ask Pulse) */}
      <ClinicalFloatingSideActions
        consultHref={`/doctors?speciality=${encodeURIComponent(detail.categorySlug || detail.category)}`}
        consultLabel={"Find a\nDoctor"}
        conditionTitle={detail.title}
        pulseQuery={`I want to learn more about "${detail.title}": clinical advice, diagnosis, and treatment options.`}
        isScrolled={isScrolled}
      />
    </motion.div>
  );
}
