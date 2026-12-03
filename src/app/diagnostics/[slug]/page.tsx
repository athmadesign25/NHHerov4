"use client";

import { warmClinicalImage } from "@/lib/clinicalCardImage";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import { specialityBookingEntry } from "@/features/search/specialityBookingEntry";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useHeroShrink } from "@/features/clinical-library/lib/useHeroShrink";
import { normalizeHeroMetricValue } from "@/lib/heroMetrics";
import {
  Link as LinkIcon,
  PhoneCall,
  Plus,
  Minus,
  Check,
  Share2
} from "lucide-react";
import Breadcrumbs from "@/features/clinical-library/components/ui/Breadcrumbs";
import RollingNumber from "@/components/ui/RollingNumber";
import TextSweepEffect from "@/features/clinical-library/components/ui/TextSweepEffect";
import { getDiagnosticDetailData, DiagnosticDetailData } from "@/data/diagnosticsData";
import { HospitalCard } from "@/features/clinical-library/components/ui/HospitalCarousel";
import carouselStyles from "@/features/clinical-library/components/ui/HospitalCarousel.module.css";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import SpecialityFAQ from "@/features/clinical-library/components/ui/SpecialityFAQ";
import BlogCtaBanner from "@/features/clinical-library/components/blog/BlogCtaBanner";
import {
  ClinicalSummaryBanner,
  ClinicalEditorialFigures,
} from "@/features/clinical-library/components/ui/ClinicalReviewedBySection";
import MedicallyReviewedBand from "@/features/clinical-library/components/ui/MedicallyReviewedBand";
import {
  NearbySpecialistsCarousel,
  NearbyCareCentresCarousel,
} from "@/components/ui/NearbyClinicalCarousels";
import ShareWidget from "@/components/ui/ShareWidget";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import ClinicalAtAGlanceCard from "@/components/ui/ClinicalAtAGlanceCard";
import DetailStickyBreadcrumb from "@/features/clinical-library/components/ui/DetailStickyBreadcrumb";
import {
  DetailBulletList,
  DetailNumberedSteps,
  DetailSimpleFactsRow,
} from "@/components/ui/DetailReadingBlocks";
import styles from "./DiagnosticDetail.module.css";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function DiagnosticDetailPage({ params }: PageProps) {
  const { slug } = React.use(params);
  const detail: DiagnosticDetailData = getDiagnosticDetailData(slug);

  const [activeSection, setActiveSection] = useState<string>("overview");
  const [copyToast, setCopyToast] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // CoE-style sticky hero inset over clean white reading surface
  const { containerRef: heroShrinkRef, wrapperStyle: heroWrapperStyle, heroMotionStyle, pageMotionStyle } =
    useHeroShrink("detail");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    let ticking = false;

    const syncActiveSection = () => {
      const scrollPos = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      setIsScrolled(scrollPos > 320);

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
    {
      value: normalizeHeroMetricValue(detail.metrics.turnaround, "time", "2–6 Hrs"),
      label: "Report Turnaround",
    },
    { value: "99.9%", label: "Lab Accuracy" },
    { value: "1,500+", label: "Accredited Tests" },
    { value: "100%", label: "NABL Accredited" },
  ];

  return (
    <motion.div
      className={styles.detailPageContainer}
      style={pageMotionStyle}
    >
      {/* ─── DETAIL HERO (ALIGNED TO PROCEDURE SOURCE OF TRUTH) ────────────── */}
      <div ref={heroShrinkRef} data-nav-theme="light" style={heroWrapperStyle}>
        <motion.section
          className={`${styles.detailHero} ${styles.detailHeroV2}`}
          data-nav-theme="dark"
          style={{ ...heroMotionStyle, backgroundColor: "var(--color-library-hero-base)" }}
        >
          <ClinicalHeroBackdrop src={warmClinicalImage(detail.heroImage, "hero")} />

          <div className={styles.heroInner}>
            <div className={styles.heroSplitLayout}>
              <div className={styles.heroContent}>
                <motion.div
                  className={styles.heroBreadcrumbs}
                  initial={{ opacity: 0, y: -16, filter: "blur(12px)" }}
                  animate={{ opacity: 0.85, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.1, duration: 0.5, ease: "easeOut" }}
                >
                  <Breadcrumbs
                    items={[
                      { label: "Home", href: "/" },
                      { label: "Diagnostics", href: "/diagnostics" },
                      { label: detail.shortTitle },
                    ]}
                    theme="dark"
                  />
                </motion.div>

                <h1 className={styles.heroTitle}>
                  <TextSweepEffect words={[detail.heroTitle]} sweepMs={1200} delayMs={80} finalColor="var(--dyn-heading, #FFFFFF)" />
                </h1>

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

                <motion.div
                  initial={{ opacity: 0, y: 16, filter: "blur(12px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.75, duration: 0.5, ease: "easeOut" }}
                  style={{ display: "inline-flex" }}
                >
                  <Link
                    href={`/doctors?speciality=${encodeURIComponent(detail.specialitySlug)}`}
                    className={styles.heroButton}
                  >
                    Book Diagnostic Test
                  </Link>
                </motion.div>

                {statsList.length > 0 && (
                  <motion.div
                    className={styles.desktopStatsContainer}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.85, duration: 0.5, ease: "easeOut" }}
                  >
                    <div data-hero-stats className={styles.desktopStatsGrid}>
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

              {statsList.length > 0 && (
                <div className={styles.heroSidePanelWrap}>
                  <motion.div
                    className={styles.statsGlassContainer}
                    initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  >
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
        parentLabel="Diagnostics & Lab Tests"
        parentHref="/diagnostics"
        motionKey={`diag-sticky-breadcrumb-${detail.slug}`}
      />

      {/* ─── MAIN CONTENT BODY ────────────────────────────────────────────── */}
      <div
        className={`${styles.readingExperienceWrapper} ${styles.readingExperienceWrapperV2}`}
        data-nav-theme="light"
      >
        <main className={styles.mainLayoutContainer}>
          {/* Full-width Clinical Pathway Banner positioned above the Two-Column Index (Web only) */}
          <ClinicalAtAGlanceCard
            bookingHref="/diagnostics"
            secondOpinionHref="/book-an-appointment?flow=second-opinion"
            theme="dynamic"
          />

          <div className={styles.twoColumnGrid}>
            {/* Sticky Table of Contents Sidebar */}
            <aside className={styles.stickySidebar}>
              <div className={styles.tocSectionSelector}>
                <div className={styles.tocEyebrow}>
                  <span>On This Investigation</span>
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

              {/* Mobile Persistent Share Icon Pill inside sticky header */}
              <button
                type="button"
                className={styles.mobileStickyShareBtn}
                onClick={handleShare}
                aria-label="Share this guide"
                title="Share"
              >
                <Share2 size={16} />
              </button>

              {/* Standardized Share widget */}
              <ShareWidget shareTitle={detail.title} title="Share this test guide" />

              {/* 24×7 Care Helpline Contact Companion (Below Share on Index Side) */}
              <ContactCareSidebarCard
                subtitle="Immediate assistance for lab test bookings, home collection & doctor consultations."
                theme="dynamic"
              />

              {/* Compact On-Demand Feedback Widget */}
              <GuideFeedbackWidget guideType="test guide" theme="dynamic" />
            </aside>

            {/* Reading Content Focus Canvas */}
            <div className={styles.contentFocusCanvas}>
              {/* SECTION: Overview & 4-5 Line Clinical Summary */}
              <section id="overview" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Investigation Overview</h2>
                <ClinicalSummaryBanner
                  eyebrow={`${detail.modality} · Diagnostic Investigation Summary`}
                  summary={`${detail.leadParagraph} ${detail.testProcedure}`}
                  reviewerName={detail.doctors[0]?.name || "Dr. Devi Prasad Shetty"}
                  theme="dynamic"
                />
                <DetailSimpleFactsRow
                  items={[
                    { label: "Modality", value: detail.modality },
                    { label: "Turnaround", value: detail.metrics.turnaround },
                    { label: "Preparation", value: detail.metrics.preparation },
                  ]}
                />
              </section>

              {/* SECTION: Clinical Indications */}
              <section id="why-done" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Why This Test Is Done (Indications)</h2>
                <p className={styles.sectionLeadText}>
                  Your physician or consultant may order a {detail.shortTitle} for screening, diagnosis, or post-treatment monitoring:
                </p>
                <DetailBulletList items={detail.whyItIsDone} marginTop="sm" />
              </section>

              {/* SECTION: Preparation & Fasting */}
              <section id="preparation" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Preparation &amp; Instructions</h2>
                <p className={styles.sectionLeadText}>
                  Following standard preparation protocols ensures high diagnostic accuracy and avoids test rescheduling:
                </p>
                <DetailNumberedSteps
                  steps={detail.preparationInstructions.map((prep) => ({
                    description: prep,
                  }))}
                />
              </section>

              {/* SECTION: Procedure & Experience */}
              <section id="procedure" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Procedure &amp; Patient Experience</h2>
                <p className={styles.sectionLeadText}>
                  What to expect during your test appointment at Narayana Health diagnostics centers:
                </p>
                <p className={styles.leadParagraph}>
                  {detail.testProcedure}
                </p>

                <ClinicalEditorialFigures
                  items={[
                    {
                      src: warmClinicalImage(detail.heroImage, "hero") || "/images/procedures/procedure_mri.png",
                      alt: `${detail.shortTitle} diagnostic suite`,
                      caption: `NABL & NABH Accredited Diagnostic Facility · ${detail.shortTitle}`,
                    },
                    {
                      src: "/images/procedures/procedure_mri.png",
                      alt: `${detail.shortTitle} automated analysis`,
                      caption: `Automated High-Precision Assay & Specialist Reporting (${detail.speciality})`,
                    },
                  ]}
                />
              </section>


              {/* SECTION: Recommended Specialists Carousel (Modular & Softened Gradient) */}
              <NearbySpecialistsCarousel
                id="specialists"
                title="Consult Senior Specialists"
                subtitle={`Discuss your diagnostic findings with expert consultants in ${detail.speciality}:`}
                doctors={detail.doctors}
                specialityFilter={detail.specialitySlug}
                actionLabel="Consult"
              />

              {/* SECTION: Accredited Centers Carousel (Multi-unit Bangalore & NH Network) */}
              <NearbyCareCentresCarousel
                id="centers"
                title="Accredited Diagnostics Centers"
                subtitle="Undergo your diagnostic evaluation across our multiple Bangalore units, state-of-the-art imaging suites, and accredited central laboratories:"
                hospitals={detail.hospitals}
              />

              {/* Mobile-Only Community Share & 24×7 Care Helpline Companion above FAQ Section */}
              <div className={styles.mobilePreFaqCompanion}>
                <ShareWidget shareTitle={detail.title} />
                <div className={styles.mobilePreFaqDivider} aria-hidden />
                <ContactCareSidebarCard theme="dynamic" />
              </div>

              {/* SECTION: FAQs */}
              <section id="faqs" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Frequently Asked Questions</h2>
                <SpecialityFAQ faqs={detail.faqs} theme="light" fluid />
              </section>
            </div>
          </div>

          <MedicallyReviewedBand
            id="medically-reviewed-by"
            theme="light"
            fluid
            specialityName={detail.speciality}
            reviewer={{
              name: detail.doctors[0]?.name || "Dr. Devi Prasad Shetty",
              designation: "Senior Consultant & Diagnostic Lead",
              specialty: detail.doctors[0]?.speciality || detail.speciality,
              image: detail.doctors[0]?.image || "/doctors/doc_vivek.jpg",
              reviewDate: "November 2026",
            }}
          />
        </main>
      </div>

      {/* ─── PRE-FOOTER CTA CARD BANNER (UNIVERSAL DESIGN TOKEN) ─────── */}
      <BlogCtaBanner
        eyebrow="NABL ACCREDITED LABORATORY NETWORK"
        title="Need Doorstep Home Sample Collection?"
        subtitle="Our trained, vaccinated phlebotomists collect blood and pathology samples directly from your home with barcode verification and automated temperature-controlled transit."
        primaryBtn={{
          href: specialityBookingEntry(detail.specialitySlug),
          text: "Schedule Home Collection",
        }}
        secondaryBtn={{
          href: "/health-checkups",
          text: "Explore Health Packages",
        }}
        phoneText="Diagnostics Helpline: 1800 309 0309"
        phoneHref="tel:18003090309"
      />

      {/* Unified Clinical FAB (Book Consultation, Contact Support, Ask Pulse) */}
      <ClinicalFloatingSideActions
        consultHref={`/doctors?speciality=${encodeURIComponent(detail.specialitySlug)}`}
        consultLabel={"Book\nConsultation"}
        conditionTitle={detail.shortTitle}
        pulseQuery={`I want to know about ${detail.title}: test preparation, procedure details, and how to get results.`}
        isScrolled={isScrolled}
      />
    </motion.div>
  );
}
