"use client";

import { warmClinicalImage } from "@/lib/clinicalCardImage";
import DetailReadingHero from "@/components/ui/DetailReadingHero";
import { healthCatalogueEntry } from "@/lib/healthCatalogueEntry";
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
  Share2,
  FlaskConical,
} from "lucide-react";
import { getDiagnosticDetailData, DiagnosticDetailData } from "@/data/diagnosticsData";
import { HospitalCard } from "@/features/clinical-library/components/ui/HospitalCarousel";
import carouselStyles from "@/features/clinical-library/components/ui/HospitalCarousel.module.css";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import SpecialityFAQ from "@/components/ui/SpecialityFAQ";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import DiagnosticCallbackModal from "@/components/diagnostics/DiagnosticCallbackModal";
import {
  ClinicalSummaryBanner,
  ClinicalEditorialFigures,
} from "@/features/clinical-library/components/ui/ClinicalReviewedBySection";
import MedicallyReviewedBand from "@/features/clinical-library/components/ui/MedicallyReviewedBand";
import {
  NearbyCareCentresCarousel,
} from "@/components/ui/NearbyClinicalCarousels";
import ShareWidget from "@/components/ui/ShareWidget";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import ClinicalAtAGlanceCard from "@/components/ui/ClinicalAtAGlanceCard";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import {
  DetailParagraph,
  DetailBulletList,
  DetailNumberedSteps,
  DetailSimpleFactsRow,
} from "@/components/ui/DetailReadingBlocks";
import styles from "./DiagnosticDetail.module.css";

const diagnosticsHelplineHref = "tel:18003090309";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function DiagnosticDetailPage({ params }: PageProps) {
  const { slug } = React.use(params);
  const detail: DiagnosticDetailData = getDiagnosticDetailData(slug);

  const [activeSection, setActiveSection] = useState<string>("overview");
  const [copyToast, setCopyToast] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCallbackOpen, setIsCallbackOpen] = useState(false);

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
        <DetailReadingHero
          warmPhoto
          style={heroMotionStyle}
          image={warmClinicalImage(detail.heroImage, "hero")}
          parent={{ label: "Diagnostics", href: "/diagnostics" }}
          title={detail.heroTitle}
          currentLabel={detail.shortTitle}
          introduction={detail.leadParagraph || detail.heroSubtitle}
          primaryAction={{ label: "Request a Call Back", onClick: () => setIsCallbackOpen(true) }}
          metrics={statsList}
        />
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
          {/* Full-width Diagnostics Callback Banner positioned above the Two-Column Index */}
          <ClinicalAtAGlanceCard
            desktopTitle="Diagnostics Desk"
            desktopText={`Book ${detail.shortTitle}, NABL-accredited lab tests & doorstep home sample collection with guided preparation.`}
            desktopCtaLabel="Request a Call Back"
            onBookingClick={() => setIsCallbackOpen(true)}
            secondOpinionTitle="Need Help Booking This Test?"
            secondOpinionSubtitle="Share your details for a callback within 15 mins on test prep, slots & home sample collection."
            secondOpinionLabel="Request a Call Back"
            onSecondOpinionClick={() => setIsCallbackOpen(true)}
            mobileIcon={<FlaskConical size={20} />}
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
                <DetailParagraph spaceAfter>
                  Your physician or consultant may order a {detail.shortTitle} for screening, diagnosis, or post-treatment monitoring:
                </DetailParagraph>
                <DetailBulletList items={detail.whyItIsDone} marginTop="sm" />
              </section>

              {/* SECTION: Preparation & Fasting */}
              <section id="preparation" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Preparation &amp; Instructions</h2>
                <DetailParagraph spaceAfter>
                  Following standard preparation protocols ensures high diagnostic accuracy and avoids test rescheduling:
                </DetailParagraph>
                <DetailNumberedSteps
                  steps={detail.preparationInstructions.map((prep) => ({
                    description: prep,
                  }))}
                />
              </section>

              {/* SECTION: Procedure & Experience */}
              <section id="procedure" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Procedure &amp; Patient Experience</h2>
                <DetailParagraph spaceAfter>
                  What to expect during your test appointment at Narayana Health diagnostics centers:
                </DetailParagraph>
                <DetailParagraph spaceAfter>
                  {detail.testProcedure}
                </DetailParagraph>

                <ClinicalEditorialFigures
                  items={[
                    {
                      src: warmClinicalImage(detail.heroImage, "hero"),
                      alt: detail.heroCaption ?? `${detail.shortTitle} diagnostic suite`,
                      caption: detail.heroCaption ?? `NABL & NABH Accredited Diagnostic Facility · ${detail.shortTitle}`,
                    },
                    ...(detail.figureImage ? [{
                      src: detail.figureImage,
                      alt: detail.figureCaption ?? `${detail.shortTitle} automated analysis`,
                      caption: detail.figureCaption ?? `Automated High-Precision Assay & Specialist Reporting (${detail.speciality})`,
                    }] : []),
                  ]}
                />
              </section>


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

          {/* Case 1 Institutional Review: Office of the Group Chief Medical Director */}
          <MedicallyReviewedBand
            id="medically-reviewed-by"
            template="cmd"
            theme="light"
            fluid
            lastReviewed="15 November 2026"
          />
        </main>
      </div>

      {/* ─── PRE-FOOTER CTA CARD BANNER (UNIVERSAL DESIGN TOKEN) ─────── */}
      <BlogCtaBanner
        title={`Need Help Booking ${detail.shortTitle} or Home Collection?`}
        subtitle="Share your details and our NABL-accredited diagnostics desk will call you back within 15 minutes to schedule your test, explain preparation steps, or arrange doorstep sample collection."
        primaryBtn={{
          onClick: () => setIsCallbackOpen(true),
          text: "Request a Call Back",
        }}
        secondaryBtn={{
          href: healthCatalogueEntry("package"),
          text: "Explore Health Packages",
        }}
        phoneText="Diagnostics Helpline: 1800 309 0309"
        phoneHref={diagnosticsHelplineHref}
      />

      <DiagnosticCallbackModal
        isOpen={isCallbackOpen}
        onClose={() => setIsCallbackOpen(false)}
        defaultTestName={detail.shortTitle}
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
