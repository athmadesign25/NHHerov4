"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useHeroShrink } from "@/lib/useHeroShrink";
import { useCarouselPeekHint } from "@/lib/useCarouselPeekHint";
import {
  Link as LinkIcon,
  PhoneCall,
  Plus,
  Minus,
  Share2,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Check,
  XCircle,
  AlertCircle,
} from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import RollingNumber from "@/components/ui/RollingNumber";
import MobileRollingStats from "@/components/ui/MobileRollingStats";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { getProcedureDetailData, ProcedureDetailData } from "@/data/procedureDetailGenerator";
import { HospitalCard } from "@/components/ui/HospitalCarousel";
import carouselStyles from "@/components/ui/HospitalCarousel.module.css";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import SpecialityMobileBookingFAB from "@/components/speciality/SpecialityMobileBookingFAB";
import SpecialityFAQ from "@/components/ui/SpecialityFAQ";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import {
  ClinicalSummaryBanner,
  ClinicalEditorialFigures,
} from "@/components/ui/ClinicalReviewedBySection";
import MedicallyReviewedBand from "@/components/ui/MedicallyReviewedBand";
import {
  NearbySpecialistsCarousel,
  NearbyCareCentresCarousel,
} from "@/components/ui/NearbyClinicalCarousels";
import ShareWidget from "@/components/ui/ShareWidget";
import ProfileShare from "@/app/search/designs/d20/ProfileShare";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import ClinicalAtAGlanceCard from "@/components/ui/ClinicalAtAGlanceCard";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import { duration, ease } from "@/lib/motion";
import specialityStyles from "@/components/speciality/SpecialityDesign2.module.css";
import styles from "./ProcedureDetail.module.css";
import { specialityBookingEntry } from "@/features/search/specialityBookingEntry";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function ProcedureDetailPage({ params }: PageProps) {
  const { slug } = React.use(params);

  // Dynamically resolve clinical procedure data tailored to this exact procedure
  const detail: ProcedureDetailData = getProcedureDetailData(slug);

  const [activeSection, setActiveSection] = useState<string>("overview");
  const [copyToast, setCopyToast] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeFeaturedDoctorIndex, setActiveFeaturedDoctorIndex] = useState(0);
  const featuredDoctorTrackRef = useRef<HTMLDivElement>(null);
  const featuredDoctorCardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const handleFeaturedDoctorScroll = () => {
    const track = featuredDoctorTrackRef.current;
    if (!track) return;
    const trackRect = track.getBoundingClientRect();
    const trackPaddingLeft = typeof window !== "undefined" ? (parseFloat(window.getComputedStyle(track).paddingLeft) || 0) : 0;
    const targetLeft = trackRect.left + trackPaddingLeft;
    let closestIndex = 0;
    let minDiff = Infinity;
    featuredDoctorCardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const cardRect = card.getBoundingClientRect();
      const diff = Math.abs(cardRect.left - targetLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = idx;
      }
    });
    setActiveFeaturedDoctorIndex(closestIndex);
  };

  const scrollToFeaturedDoctor = (index: number) => {
    setActiveFeaturedDoctorIndex(index);
    const card = featuredDoctorCardRefs.current[index];
    if (card) {
      card.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "start",
      });
    }
  };

  const scrollFeaturedDoctorPrev = () => {
    const nextIdx = Math.max(0, activeFeaturedDoctorIndex - 1);
    scrollToFeaturedDoctor(nextIdx);
  };

  const scrollFeaturedDoctorNext = (total: number) => {
    const nextIdx = Math.min(total - 1, activeFeaturedDoctorIndex + 1);
    scrollToFeaturedDoctor(nextIdx);
  };

  // CoE-style sticky hero inset over clean white reading surface
  const { containerRef: heroShrinkRef, wrapperStyle: heroWrapperStyle, heroMotionStyle, pageMotionStyle } =
    useHeroShrink("detail");

  useCarouselPeekHint(featuredDoctorTrackRef, slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  // Scroll listener for:
  // 1. Sticky active Table of Contents
  // 2. Transforming hero Book Consultation CTA into the bottom-right floating FAB dock
  useEffect(() => {
    let ticking = false;

    const syncActiveSection = () => {
      const scrollPos = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      setIsScrolled(scrollPos > 320);

      // Check if user has reached or is near bottom of the page (activate last section)
      const scrollBottom = window.innerHeight + scrollPos;
      const docHeight = document.documentElement.scrollHeight;
      if (scrollBottom >= docHeight - 80 && detail.toc.length > 0) {
        const lastId = detail.toc[detail.toc.length - 1].id;
        setActiveSection((prev) => (prev !== lastId ? lastId : prev));
        return;
      }

      // Viewport reading zone threshold: 160px from top (just below navbar & sticky header)
      const triggerY = 160;
      let matchedId = detail.toc[0]?.id || "overview";

      for (const item of detail.toc) {
        const el = document.getElementById(item.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= triggerY) {
            matchedId = item.id;
          }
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
    syncActiveSection(); // initialize on mount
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
        navRail.scrollTop -= (railRect.top - linkRect.top + 10);
      } else if (linkRect.bottom > railRect.bottom) {
        navRail.scrollTop += (linkRect.bottom - railRect.bottom + 10);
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
          text: detail.leadParagraph,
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

  const statsList = [
    detail.metrics.successRate ? { value: detail.metrics.successRate, label: "Success Rate" } : null,
    detail.metrics.duration ? { value: detail.metrics.duration, label: "Duration" } : null,
    detail.metrics.hospitalStay ? { value: detail.metrics.hospitalStay, label: "Typical Stay" } : null,
    detail.metrics.recoveryTime ? { value: detail.metrics.recoveryTime, label: "Recovery Period" } : null,
  ].filter(Boolean) as { value: string; label: string }[];

  return (
    <motion.div
      className={styles.detailPageContainer}
      style={pageMotionStyle}
    >
      {/* ─── DETAIL HERO (MATCHING SPECIALTY HERO ARCHITECTURE WITH IMAGE CANVAS) ───── */}
      <div ref={heroShrinkRef} data-nav-theme="light" style={heroWrapperStyle}>
        <motion.section
          className={`${styles.detailHero} ${styles.detailHeroV2}`}
          data-nav-theme="dark"
          style={heroMotionStyle}
        >
          <div className={styles.heroBg}>
            <Image
              src={detail.heroImage}
              alt=""
              fill
              priority
              sizes="100vw"
              className={styles.heroBgImage}
            />
            <div className={styles.heroBottomFade} />
          </div>

          <div className={styles.heroInner}>
            <div className={styles.heroSplitLayout}>
              <div className={styles.heroContent}>
                <motion.div
                  className={styles.heroBreadcrumbs}
                  style={{ marginBottom: "-8px", opacity: 0.6 }}
                  initial={{ opacity: 0, y: -16, filter: "blur(12px)" }}
                  animate={{ opacity: 0.6, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.1, duration: 0.5, ease: "easeOut" }}
                >
                  <Breadcrumbs
                    hideOnMobile
                    items={[
                      { label: "Home", href: "/" },
                      { label: "Treatments & Procedures", href: "/treatments" },
                      { label: detail.shortTitle },
                    ]}
                    theme="dark"
                  />
                </motion.div>

                {/* Title with TextSweepEffect */}
                <h1 className={styles.heroTitle}>
                  <TextSweepEffect words={[detail.heroTitle]} sweepMs={1200} delayMs={80} finalColor="#FFFFFF" />
                </h1>

                {/* Subtext */}
                {(detail.leadParagraph || detail.heroSubtitle) && (
                  <motion.p
                    className={styles.heroDesc}
                    initial={{ opacity: 0, y: -16, filter: "blur(12px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ delay: 0.6, duration: 0.5, ease: "easeOut" }}
                  >
                    {detail.leadParagraph || detail.heroSubtitle}
                  </motion.p>
                )}

                {/* Actions: Primary CTA Button */}
                <motion.div
                  initial={{ opacity: 0, y: 16, filter: "blur(12px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.75, duration: 0.5, ease: "easeOut" }}
                  style={{ display: "inline-flex" }}
                >
                  <Link
                    href={specialityBookingEntry(detail.specialitySlug)}
                    className={styles.heroButton}
                  >
                    Book Consultation
                  </Link>
                </motion.div>

                {/* Desktop Horizontal Stats Grid below CTA Button (> 1100px) */}
                {statsList.length > 0 && (
                  <motion.div
                    className={styles.desktopStatsContainer}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.85, duration: 0.5, ease: "easeOut" }}
                  >
                    <div className={styles.desktopStatsGrid}>
                      {statsList.map((stat, i) => (
                        <div className={styles.desktopMetricItem} key={i}>
                          <div className={styles.desktopMetricInner}>
                            <div className={styles.desktopMetricValue}>
                              <RollingNumber
                                value={stat.value}
                                delay={0.15 + i * 0.08}
                                duration={1.2}
                              />
                            </div>
                            <div className={styles.desktopMetricLabel}>
                              {stat.label}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Right side panel adjacent to hero title (Responsive mweb <= 1100px) */}
              {statsList.length > 0 && (
                <div className={styles.heroSidePanelWrap}>
                  <motion.div
                    className={styles.statsGlassContainer}
                    initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {/* Responsive mweb continuous auto-scrolling ticker (<= 1100px) */}
                    <div className={styles.mobileTickerContainer}>
                      <div className={styles.mobileTickerTrack}>
                        {[1, 2].map((setNum) => (
                          <div
                            key={setNum}
                            className={styles.mobileTickerGroup}
                            aria-hidden={setNum === 2 ? "true" : undefined}
                          >
                            {statsList.map((stat, i) => (
                              <div className={styles.metricItem} key={`ticker-${setNum}-${i}`}>
                                <div className={styles.metricItemInner}>
                                  <div className={styles.metricValue}>
                                    <RollingNumber
                                      value={stat.value}
                                      delay={0.15 + i * 0.08}
                                      duration={1.2}
                                    />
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
                  </motion.div>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      </div>

      <DetailStickyBreadcrumb
        currentTitle={detail.shortTitle}
        parentLabel="Treatments & Procedures"
        motionKey={`proc-sticky-breadcrumb-${detail.slug}`}
      />

      {/* ─── MAIN CONTENT BODY ON PURE WHITE READING SURFACE ────────── */}
      <div
        className={`${styles.readingExperienceWrapper} ${styles.readingExperienceWrapperV2}`}
        data-nav-theme="light"
      >
        <main className={styles.mainLayoutContainer}>
          {/* ─── TOP FEATURED DOCTORS SECTION (SHOWN FOR THIS PROCEDURE DIRECTLY BELOW HERO) ─── */}
          {detail.topDoctors && detail.topDoctors.length > 0 && (() => {
            const featuredDoctors = detail.topDoctors;
            const isSingle = featuredDoctors.length === 1;
            const isMulti = featuredDoctors.length > 2;
            return (
              <section className={styles.topDoctorsSection} id="featured-doctors" aria-label="Featured Doctors">
                <div className={styles.topDoctorsHeader}>
                  <h2 className={styles.topDoctorsTitle}>
                    <TextSweepEffect
                      words={["Featured Doctors"]}
                      sweepMs={1500}
                      sweepColor="#034EA2"
                      sweepHighlightColor="#ED1C24"
                      finalColor="var(--v2-heading, #0f172a)"
                    />
                  </h2>
                  <motion.p
                    className={styles.topDoctorsSubtitle}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                  >
                    Senior Narayana Health clinicians answering patient queries, providing second opinions, and performing advanced {detail.shortTitle.toLowerCase()} procedures.
                  </motion.p>
                </div>

                <div className={specialityStyles.featuredDoctorsCarouselWrapper}>
                  {isMulti && (
                    <button
                      type="button"
                      className={`${specialityStyles.arrowBtn} ${specialityStyles.arrowBtnLeft} ${specialityStyles.desktopOnly}`}
                      onClick={() => scrollFeaturedDoctorPrev()}
                      disabled={activeFeaturedDoctorIndex === 0}
                      aria-label="Previous featured doctors"
                    >
                      <ChevronLeft size={22} strokeWidth={2} />
                    </button>
                  )}

                  <div
                    className={`${specialityStyles.featuredDoctorsContainer} ${isSingle ? specialityStyles.featuredDoctorsContainerSingle : ""} ${isMulti ? specialityStyles.featuredDoctorsContainerCarousel : ""}`}
                    ref={featuredDoctorTrackRef}
                    onScroll={handleFeaturedDoctorScroll}
                  >
                    <div className={`${specialityStyles.topDoctorsGrid} ${isSingle ? specialityStyles.topDoctorsGridSingle : ""} ${isMulti ? specialityStyles.topDoctorsGridCarousel : ""}`}>
                      {featuredDoctors.map((doc, idx) => (
                        <motion.div
                          key={`${doc.name}-${idx}`}
                          ref={(el) => {
                            featuredDoctorCardRefs.current[idx] = el;
                          }}
                          className={`${specialityStyles.doctorBlendCard} ${isSingle ? specialityStyles.doctorBlendCardSingle : ""}`}
                          initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          viewport={{ once: true, margin: "-60px" }}
                          transition={{
                            duration: 0.6,
                            delay: 0.1 * idx,
                            ease: ease.spring,
                          }}
                        >
                          {/* Left: Image Container inside Card */}
                          <Link
                            href={`/doctors/${doc.profileSlug || doc.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                            className={specialityStyles.doctorImageBlendCol}
                            aria-label={`View profile of ${doc.name}`}
                          >
                            <Image
                              src={doc.image}
                              alt={doc.name}
                              fill
                              sizes="(max-width: 640px) 260px, (max-width: 1024px) 340px, 420px"
                              className={specialityStyles.doctorBlendImg}
                            />
                          </Link>

                          {/* Right: Text Col */}
                          <div className={specialityStyles.doctorTextCol}>
                            <div className={specialityStyles.doctorTextTop}>
                              {doc.bio && (
                                <div className={specialityStyles.doctorCardBioWrapper}>
                                  {doc.bio.split("\n\n").map((para, pIdx) => (
                                    <p key={pIdx} className={specialityStyles.doctorCardBio}>
                                      {para}
                                    </p>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className={specialityStyles.identityText}>
                              <h3 className={specialityStyles.name} aria-label={doc.name}>
                                <span>{doc.name}</span>
                              </h3>
                              <div className={specialityStyles.identityMeta}>
                                <div className={specialityStyles.specialityGroup}>
                                  <span className={specialityStyles.speciality}>
                                    {doc.speciality || doc.designation}
                                  </span>
                                </div>
                                {doc.experience && (() => {
                                  const years = doc.experience.match(/\d+(?:\.\d+)?/)?.[0];
                                  const label = years ? `${years}+ yrs` : doc.experience;
                                  const aria = years ? `${years}+ years experience` : `${doc.experience} experience`;
                                  return (
                                    <span className={specialityStyles.experience} aria-label={aria}>
                                      <span className={specialityStyles.metaSeparator} aria-hidden="true">·</span>
                                      <strong>{label}</strong>
                                    </span>
                                  );
                                })()}
                              </div>
                              <Link
                                href={`/doctors/${doc.profileSlug || doc.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                                className={specialityStyles.profileLink}
                                aria-label={`View profile of ${doc.name}`}
                              >
                                View profile <ArrowRight size={14} aria-hidden="true" />
                              </Link>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {isMulti && (
                    <button
                      type="button"
                      className={`${specialityStyles.arrowBtn} ${specialityStyles.arrowBtnRight} ${specialityStyles.desktopOnly}`}
                      onClick={() => scrollFeaturedDoctorNext(featuredDoctors.length)}
                      disabled={activeFeaturedDoctorIndex >= featuredDoctors.length - 2}
                      aria-label="Next featured doctors"
                    >
                      <ChevronRight size={22} strokeWidth={2} />
                    </button>
                  )}
                </div>

                {/* Responsive & Web Carousel Controls */}
                {featuredDoctors.length > 1 && (
                  <div className={`${specialityStyles.featuredDoctorCarouselControls} ${isMulti ? specialityStyles.featuredDoctorCarouselControlsWeb : ""}`}>
                    <div className={specialityStyles.doctorCarouselDots} role="tablist" aria-label="Featured doctors carousel pagination">
                      {featuredDoctors.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          role="tab"
                          aria-selected={activeFeaturedDoctorIndex === idx}
                          aria-label={`Featured Doctor ${idx + 1} of ${featuredDoctors.length}`}
                          className={`${specialityStyles.doctorCarouselDot} ${activeFeaturedDoctorIndex === idx ? specialityStyles.doctorActiveDot : ""}`}
                          onClick={() => scrollToFeaturedDoctor(idx)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </section>
            );
          })()}

          {/* Full-width Clinical Pathway Banner positioned above the Two-Column Index */}
          <ClinicalAtAGlanceCard
            bookingHref="/book-an-appointment"
            secondOpinionHref="/book-an-appointment?flow=second-opinion"
            theme="dynamic"
          />

          <div className={styles.twoColumnGrid}>
            {/* ─── LEFT COLUMN: UNBOXED SECTION SELECTOR ON GRADIENT ─────── */}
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

              {/* Mobile Persistent ProfileShare Glass Pill inside sticky header */}
              <div className={styles.mobileStickyShareWrap}>
                <ProfileShare
                  title={detail.title}
                  profileUrl={`/procedures/${detail.slug}`}
                />
              </div>

              {/* Standardized Share Widget with Twitter, LinkedIn, Facebook, Copy Link */}
              <ShareWidget shareTitle={detail.title} />

              {/* 24×7 Care Helpline Contact Companion (Below Share on Index Side) */}
              <ContactCareSidebarCard theme="dynamic" />

              {/* Compact On-Demand Feedback Widget */}
              <GuideFeedbackWidget guideType="procedure guide" theme="dynamic" />
            </aside>

            {/* ─── RIGHT COLUMN: ARTICLE DETAILS (UNIFIED EDITORIAL LAYOUT) ─── */}
            <article className={styles.articleContent}>
              {/* 1. Overview & Clinical Executive Summary */}
              <section id="overview" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>
                  {detail.title}
                </h2>
                <ClinicalSummaryBanner
                  summary={`${detail.leadParagraph} ${detail.whatIsIt.description}`}
                  reviewerName={detail.doctors[0]?.name || "Dr. Devi Prasad Shetty"}
                  theme="dynamic"
                />

                {/* Clean Clinical Figure (No nested cards or duplicate metrics) */}
                <div className={styles.clinicalFigureContainer}>
                  <Image
                    src={detail.heroImage}
                    alt={`${detail.title} clinical reference`}
                    fill
                    sizes="(max-width: 900px) 100vw, 840px"
                    className={styles.clinicalFigureImage}
                  />
                  <div className={styles.clinicalFigureCaption}>
                    Clinical Reference &middot; Narayana Health {detail.speciality} Care Protocol
                  </div>
                </div>
              </section>

              {/* 2. What Is It? */}
              <section id="what-is-it" className={styles.sectionBlock}>
                <h3 className={styles.subSectionTitle}>
                  {detail.whatIsIt.title}
                </h3>
                <p className={styles.bodyParagraph}>
                  {detail.whatIsIt.description}
                </p>
                <div className={styles.keyPointsCard}>
                  <ul className={styles.bulletList}>
                    {detail.whatIsIt.keyPoints.map((point, i) => (
                      <li key={i} className={styles.bulletItem}>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* 3. Clickable Symptoms & Warning Signs (Interactive Triage Signal List) */}
              <section id="symptoms" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>
                  {detail.symptoms.title}
                </h2>
                <p className={styles.bodyParagraph}>
                  {detail.symptoms.description}
                </p>
                <div className={styles.symptomsTriageList}>
                  {detail.symptoms.items.map((sym, i) => (
                    <Link
                      key={i}
                      href={`/search?q=${encodeURIComponent(sym.name)}`}
                      className={styles.symptomTriageItem}
                      title={`Explore clinical guidance for ${sym.name}`}
                    >
                      <div className={styles.symptomTriageIndicator}>
                        <span className={styles.triageSignalDot} />
                      </div>
                      <div className={styles.symptomTriageContent}>
                        <span className={styles.symptomTriageName}>{sym.name}</span>
                        <span className={styles.symptomTriageDesc}>&mdash; {sym.desc}</span>
                      </div>
                      <ArrowUpRight size={15} className={styles.symptomTriageArrow} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </section>

              {/* 4. Indications & Who Needs Care (Structured Clinical Condition Dossier) */}
              <section id="who-needs-care" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>
                  {detail.whoNeedsCare.title}
                </h2>
                <p className={styles.bodyParagraph}>
                  {detail.whoNeedsCare.description}
                </p>
                <div className={styles.conditionDossierContainer}>
                  {detail.whoNeedsCare.conditions.map((item, i) => (
                    <div key={i} className={styles.conditionDossierRow}>
                      <div className={styles.conditionDossierBody}>
                        <h4 className={styles.conditionDossierTitle}>{item.name}</h4>
                        <p className={styles.conditionDossierDesc}>{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 5. When Is It Recommended? */}
              <section id="when-recommended" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>
                  {detail.whenRecommended.title}
                </h2>
                <p className={styles.bodyParagraph}>
                  {detail.whenRecommended.description}
                </p>
                <ul className={styles.bulletList} style={{ marginTop: "16px" }}>
                  {detail.whenRecommended.recommendations.map((rec, i) => (
                    <li key={i} className={styles.bulletItem}>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 6. Eligibility vs Non-Eligibility */}
              <section id="eligibility" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>
                  {detail.eligibility.title}
                </h2>
                <div className={styles.eligibilityRow}>
                  <div className={`${styles.eligibilityCol} ${styles.eligibilityColPositive}`}>
                    <div className={styles.eligibilityHeader}>
                      <CheckCircle2
                        size={17}
                        className={styles.eligibilityIconPositive}
                        aria-hidden="true"
                      />
                      <h3 className={styles.eligibilityHeading}>General Eligibility Criteria</h3>
                    </div>
                    <ul className={styles.comparisonList}>
                      {detail.eligibility.eligiblePoints.map((pt, i) => (
                        <li key={i} className={styles.comparisonItem}>
                          <Check
                            size={15}
                            className={`${styles.comparisonItemIcon} ${styles.eligibilityIconPositive}`}
                            aria-hidden="true"
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div id="who-not-eligible" className={`${styles.eligibilityCol} ${styles.eligibilityColCaution}`}>
                    <div className={styles.eligibilityHeader}>
                      <XCircle
                        size={17}
                        className={styles.eligibilityIconCaution}
                        aria-hidden="true"
                      />
                      <h3 className={styles.eligibilityHeading}>Contraindications &amp; Precautions</h3>
                    </div>
                    <ul className={styles.comparisonList}>
                      {detail.eligibility.notEligiblePoints.map((pt, i) => (
                        <li key={i} className={styles.comparisonItem}>
                          <AlertCircle
                            size={15}
                            className={`${styles.comparisonItemIcon} ${styles.eligibilityIconCaution}`}
                            aria-hidden="true"
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* 7. Surgical Approach & Steps */}
              <section id="surgical-procedure" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>
                  {detail.approach.title}
                </h2>
                <p className={styles.bodyParagraph}>
                  {detail.approach.description}
                </p>

                {/* Clean Editorial Step Sequence (No label overload) */}
                <div className={styles.approachSequence}>
                  {detail.approach.steps.map((st, i) => (
                    <div key={i} className={styles.approachStepItem}>
                      <div className={styles.stepNumCol}>
                        <span className={styles.stepBadge}>0{i + 1}</span>
                      </div>
                      <div className={styles.stepInfoCol}>
                        <h3 className={styles.stepTitle}>{st.title}</h3>
                        <p className={styles.stepDesc}>{st.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <ClinicalEditorialFigures
                  items={[
                    {
                      src: "/images/procedures/procedure_surgery.png",
                      alt: `${detail.shortTitle} surgical suite`,
                      caption: `Advanced Surgical & Interventional Suite · Precision ${detail.speciality} Care at Narayana Health`,
                    },
                    {
                      src: "/images/procedures/procedure_mri.png",
                      alt: `${detail.shortTitle} pre-operative imaging`,
                      caption: "High-Resolution Pre-Procedure Diagnostic Mapping & 3D Navigation",
                    },
                  ]}
                />
              </section>

              {/* 8. Recovery Care & Milestones */}
              <section id="recovery-care" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>
                  {detail.recoveryCare.title}
                </h2>
                <p className={styles.bodyParagraph}>
                  {detail.recoveryCare.description}
                </p>

                {/* Clean Unified Recovery Milestones Track */}
                <div className={styles.recoveryTrackCard}>
                  <div className={styles.recoveryTrackHeader}>
                    <h3 className={styles.recoveryTrackTitle}>Clinical Recovery Milestones</h3>
                    {detail.metrics.recoveryTime && (
                      <span className={styles.recoveryEstPill}>
                        Expected Duration: {detail.metrics.recoveryTime}
                      </span>
                    )}
                  </div>

                  <div className={styles.recoveryMilestonesGrid}>
                    <div className={styles.milestoneBox}>
                      <span className={styles.stepBadge}>01</span>
                      <h4 className={styles.milestoneName}>ICU Protocol</h4>
                      <span className={styles.milestoneDays}>Days 1 - 3</span>
                      <p className={styles.milestoneText}>Continuous hemodynamic monitoring, organ perfusion, and vital stability.</p>
                    </div>

                    <div className={styles.milestoneBox}>
                      <span className={styles.stepBadge}>02</span>
                      <h4 className={styles.milestoneName}>Step-Down Ward</h4>
                      <span className={styles.milestoneDays}>Days 4 - 10</span>
                      <p className={styles.milestoneText}>Bedside ambulation, respiratory therapy, and gradual diet reintroduction.</p>
                    </div>

                    <div className={styles.milestoneBox}>
                      <span className={styles.stepBadge}>03</span>
                      <h4 className={styles.milestoneName}>Home Transition</h4>
                      <span className={styles.milestoneDays}>Weeks 2 - 4</span>
                      <p className={styles.milestoneText}>Discharge protocol, scheduled telehealth reviews, and progressive mobility pacing.</p>
                    </div>

                    <div className={styles.milestoneBox}>
                      <span className={styles.stepBadge}>04</span>
                      <h4 className={styles.milestoneName}>Active Recovery</h4>
                      <span className={styles.milestoneDays}>Month 3+</span>
                      <p className={styles.milestoneText}>Resumption of daily work routines, cardiac/physical rehab, and periodic follow-up.</p>
                    </div>
                  </div>
                </div>

                <ul className={styles.bulletList} style={{ marginTop: "20px" }}>
                  {detail.recoveryCare.highlights.map((item, i) => (
                    <li key={i} className={styles.bulletItem}>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 9. Cost & Insurance (Harmonious Light Theme) */}
              <section id="cost-insurance" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>
                  {detail.cost.title}
                </h2>
                <div className={styles.costCard}>
                  <div className={styles.costHeader}>
                    <div>
                      <div className={styles.costBadge}>Estimated All-Inclusive Surgery Package</div>
                      <div className={styles.costEstimateText}>{detail.cost.estimateRange}</div>
                      <div className={styles.costInternationalText}>
                        International Patients: {detail.cost.internationalRange}
                      </div>
                    </div>
                    <Link href="/doctors" className={styles.costPrimaryBtn}>
                      <span>Request Detailed Estimate</span>
                    </Link>
                  </div>

                  <div className={styles.costInclusionsTitle}>Package Inclusions:</div>
                  <ul className={styles.costInclusionsGrid}>
                    {detail.cost.inclusions.map((inc, i) => (
                      <li key={i} className={styles.costInclusionItem}>
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>

                  <div className={styles.costInsuranceNote}>
                    <strong>Insurance &amp; Cashless Support: </strong>
                    {detail.cost.insuranceNote}
                  </div>
                </div>
              </section>

              {/* 10. Nearby Specialists Carousel (Modular & Softened Gradient Contrast) */}
              <NearbySpecialistsCarousel
                id="specialists"
                title="Specialist Surgeons & Consultants"
                subtitle="Our senior surgeons and clinical specialists bring decades of experience, board certifications, and high procedural success rates."
                doctors={detail.doctors}
                specialityFilter={detail.speciality}
                actionLabel="Book"
              />

              {/* 11. Equipped Hospitals & Care Centres Carousel (Multi-unit Bangalore & NH Network) */}
              <NearbyCareCentresCarousel
                id="hospitals"
                title="Equipped Surgical Centres & Clinics"
                subtitle="Advanced tertiary hospitals and multispeciality clinical centres across Bangalore and the Narayana Health network equipped with hybrid cath labs and 24×7 critical care."
                hospitals={detail.hospitals}
              />

              {/* Mobile-Only Community Share & 24×7 Care Helpline Companion above FAQ Section */}
              <div className={styles.mobilePreFaqCompanion}>
                <ShareWidget shareTitle={detail.title} />
                <div className={styles.mobilePreFaqDivider} aria-hidden />
                <ContactCareSidebarCard theme="dynamic" />
              </div>

              {/* 12. FAQs Accordion */}
              <section id="faqs" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>Frequently Asked Questions</h2>
                <SpecialityFAQ faqs={detail.faqs} theme="light" fluid />
              </section>
            </article>
          </div>

          <MedicallyReviewedBand
            id="medically-reviewed-by"
            theme="light"
            fluid
            specialityName={detail.speciality}
            reviewer={{
              name: detail.doctors[0]?.name || "Dr. Devi Prasad Shetty",
              designation: "Senior Consultant & Clinical Lead",
              specialty: detail.doctors[0]?.speciality || detail.speciality,
              image: detail.doctors[0]?.image || "/doctors/doc_vivek.jpg",
              reviewDate: "November 2026",
            }}
          />
        </main>
      </div>

      {/* ─── PRE-FOOTER CTA CARD BANNER (UNIVERSAL DESIGN TOKEN) ─────── */}
      <BlogCtaBanner
        eyebrow={null}
        title="Looking for a Surgical Second Opinion or Cost Estimate?"
        subtitle="Our senior surgical boards review complex diagnoses, imaging reports, and recommend minimally invasive surgical alternatives with transparent, all-inclusive pricing."
        primaryBtn={{
          href: specialityBookingEntry(detail.specialitySlug),
          text: "Book Procedure Consultation",
        }}
        secondaryBtn={{
          href: "/health-checkups",
          text: "Explore Health Packages",
        }}
        phoneText="Surgical Helpline: 1800 309 0309"
        phoneHref="tel:18003090309"
      />

      {/* Unified Clinical FAB (Book Consultation, Contact Support, Ask Pulse) - Desktop */}
      <ClinicalFloatingSideActions
        consultHref={specialityBookingEntry(detail.specialitySlug)}
        consultLabel={"Book\nConsultation"}
        conditionTitle={detail.shortTitle}
        pulseQuery={`I want to know about ${detail.title}: procedure details, eligibility, and expected recovery.`}
        isScrolled={isScrolled}
        hideOnMobile
      />

      {/* Responsive MWeb Floating Action Dock */}
      <SpecialityMobileBookingFAB
        title={detail.shortTitle || detail.title}
        subtitle={detail.speciality || "Expert clinical care"}
        phone="08067506836"
        findSpecialistHref={specialityBookingEntry(detail.specialitySlug)}
        isVisible={isScrolled}
      />
    </motion.div>
  );
}
