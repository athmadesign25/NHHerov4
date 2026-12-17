"use client";

import { specialityBookingEntry } from "@/features/search/specialityBookingEntry";

import { warmClinicalImage } from "@/lib/clinicalCardImage";
import { getMedhaImages } from "@/data/medhaLibraryImages";
import ProcedureInfographic from "@/components/ui/ProcedureInfographic";
import DetailReadingHero from "@/components/ui/DetailReadingHero";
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
import { getDiseaseDetailData, DiseaseDetailData } from "@/data/diseasesData";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import SpecialityFAQ from "@/components/ui/SpecialityFAQ";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import {
  ClinicalSummaryBanner,
  ClinicalEditorialFigures,
} from "@/features/clinical-library/components/ui/ClinicalReviewedBySection";
import MedicallyReviewedBand from "@/features/clinical-library/components/ui/MedicallyReviewedBand";
import {
  NearbySpecialistsCarousel,
  NearbyCareCentresCarousel,
} from "@/components/ui/NearbyClinicalCarousels";
import ClinicalMediaSection from "@/components/ui/ClinicalMediaSection";
import ShareWidget from "@/components/ui/ShareWidget";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import PatientEnquiryModal from "@/components/ui/PatientEnquiryModal";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import ClinicalAtAGlanceCard from "@/components/ui/ClinicalAtAGlanceCard";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import {
  DetailParagraph,
  DetailBulletList,
  DetailNumberedSteps,
  DetailSimpleFactsRow,
} from "@/components/ui/DetailReadingBlocks";
import styles from "./DiseaseDetail.module.css";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function DiseaseDetailPage({ params }: PageProps) {
  const { slug } = React.use(params);
  const detail: DiseaseDetailData = getDiseaseDetailData(slug);

  const [activeSection, setActiveSection] = useState<string>("overview");
  const [copyToast, setCopyToast] = useState(false);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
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
        // User cancelled
      }
    } else if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
      setCopyToast(true);
      setTimeout(() => setCopyToast(false), 2400);
    }
  };

  const statsList = [
    {
      value: normalizeHeroMetricValue(detail.metrics.clinicalSafety, "rate", "98.6%"),
      label: "Clinical Safety",
    },
    { value: "40+", label: "Specialities" },
    { value: "24×7", label: "Care Protocols" },
    { value: "100K+", label: "Cases Treated" },
  ];

  const media = getMedhaImages("diseases", detail.slug);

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
          imageAlt={detail.heroCaption}
          parent={{ label: "Diseases & Conditions", href: "/diseases" }}
          title={detail.heroTitle}
          currentLabel={detail.shortTitle}
          introduction={detail.leadParagraph || detail.heroSubtitle}
          primaryAction={{ label: "Consult Specialist", href: `/doctors?speciality=${encodeURIComponent(detail.specialitySlug)}` }}
          metrics={statsList}
        />
      </div>

      <DetailStickyBreadcrumb
        currentTitle={detail.shortTitle}
        parentLabel="Diseases & Conditions"
        parentHref="/diseases"
        motionKey={`disease-sticky-breadcrumb-${detail.slug}`}
      />

      {/* ─── MAIN CONTENT BODY ────────────────────────────────────────────── */}
      <div
        className={`${styles.readingExperienceWrapper} ${styles.readingExperienceWrapperV2}`}
        data-nav-theme="light"
      >
        <main className={styles.mainLayoutContainer}>
          {/* Full-width Clinical Pathway Banner positioned above the Two-Column Index (Web only) */}
          <ClinicalAtAGlanceCard
            bookingHref="/book-an-appointment"
            secondOpinionHref="/book-an-appointment?flow=second-opinion"
            theme="dynamic"
          />

          <div className={styles.twoColumnGrid}>
            {/* Sticky Table of Contents Sidebar */}
            <aside className={styles.stickySidebar}>
              <div className={styles.tocSectionSelector}>
                <div className={styles.tocEyebrow}>
                  <span>On This Condition</span>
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
              <ShareWidget shareTitle={detail.title} title="Share this guide" />

              {/* 24×7 Care Helpline Contact Companion (Below Share on Index Side) */}
              <ContactCareSidebarCard
                subtitle="Direct assistance for condition management, treatment protocols & second opinions."
                theme="dynamic"
                enquiryContext={detail.shortTitle}
                onOpenEnquiry={() => setIsEnquiryOpen(true)}
              />

              {/* Compact On-Demand Feedback Widget */}
              <GuideFeedbackWidget guideType="condition guide" theme="dynamic" />
            </aside>

            {/* Reading Content Focus Canvas */}
            <div className={styles.contentFocusCanvas}>
              {/* SECTION: Overview & 4-5 Line Clinical Summary */}
              <section id="overview" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Disease Overview</h2>
                <ClinicalSummaryBanner
                  eyebrow={`${detail.speciality} · Condition Executive Summary`}
                  summary={`${detail.leadParagraph} Early clinical recognition, precision staging (${detail.stageOrType}), and evidence-based ${detail.metrics.treatmentApproach.toLowerCase()} protocols at Narayana Health ensure optimal long-term organ preservation and patient outcomes.`}
                  reviewerName={detail.doctors[0]?.name || "Dr. Devi Prasad Shetty"}
                  theme="dynamic"
                />
                <DetailSimpleFactsRow
                  items={[
                    { label: "Speciality", value: detail.speciality },
                    { label: "Staging / Variant", value: detail.stageOrType },
                    { label: "Care Approach", value: detail.metrics.treatmentApproach },
                  ]}
                />
                <ProcedureInfographic image={media?.panels["overview"]} />
              </section>

              {/* SECTION: Symptoms */}
              <section id="symptoms" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Signs &amp; Symptoms</h2>
                <DetailParagraph spaceAfter>
                  Recognizing the clinical manifestations of {detail.shortTitle} allows for early intervention and better preservation of functional health:
                </DetailParagraph>
                <DetailBulletList items={detail.symptoms} marginTop="sm" />
                <ProcedureInfographic image={media?.panels["symptoms"]} />
              </section>

              {/* SECTION: Causes & Risk Factors */}
              <section id="risk-factors" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Causes &amp; Risk Factors</h2>
                <DetailParagraph spaceAfter>
                  Epidemiological and genetic factors play a significant role in the onset of this condition. Our specialists evaluate patient-specific risk profiles:
                </DetailParagraph>
                <div className={styles.clinicalReadingList}>
                  {detail.riskFactors.map((rf, idx) => (
                    <div key={idx} className={styles.clinicalReadingItem}>
                      <h3 className={styles.clinicalItemTitle}>{rf.factor}</h3>
                      <DetailParagraph>{rf.desc}</DetailParagraph>
                    </div>
                  ))}
                </div>
                <ProcedureInfographic image={media?.panels["risk-factors"]} />
              </section>

              {/* SECTION: Diagnostic Protocols */}
              <section id="diagnostics" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Diagnostic Protocols</h2>
                <DetailParagraph spaceAfter>
                  Narayana Health leverages cutting-edge radiology and laboratory diagnostics to stage the disease with precision:
                </DetailParagraph>
                <DetailNumberedSteps
                  steps={detail.diagnosticSteps.map((step) => ({
                    title: step.title,
                    description: step.desc,
                  }))}
                />

                <ClinicalEditorialFigures
                  items={media?.figures ?? [
                    {
                      src: warmClinicalImage(detail.heroImage, "hero"),
                      alt: detail.heroCaption ?? `${detail.shortTitle} clinical overview`,
                      caption: detail.heroCaption ?? `Pathophysiology & Clinical Assessment · ${detail.shortTitle}`,
                    },
                    ...(detail.figureImage ? [{
                      src: detail.figureImage,
                      alt: detail.figureCaption ?? `${detail.shortTitle} diagnostic imaging`,
                      caption: detail.figureCaption ?? `High-Resolution Diagnostic Staging & Multidisciplinary Review (${detail.speciality})`,
                    }] : []),
                  ]}
                />
                <ProcedureInfographic image={media?.panels["diagnostics"]} />
              </section>

              {/* SECTION: Treatment Protocols */}
              <section id="treatments" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Evidence-Based Treatment Protocols</h2>
                <DetailParagraph spaceAfter>
                  Depending on staging and patient health, our multidisciplinary teams offer advanced medical, catheter-based, and surgical options:
                </DetailParagraph>
                <div className={styles.treatmentsList}>
                  {detail.treatmentOptions.map((treat, idx) => (
                    <div key={idx} className={styles.treatmentReadingItem}>
                      <h3 className={styles.clinicalItemTitle}>{treat.title}</h3>
                      <DetailParagraph>{treat.desc}</DetailParagraph>
                    </div>
                  ))}
                </div>
                <ProcedureInfographic image={media?.panels["treatments"]} />
              </section>

              {/* SECTION: Recommended Specialists Carousel (Modular & Softened Gradient) */}
              <NearbySpecialistsCarousel
                id="specialists"
                title="Consult Senior Specialists"
                subtitle={`Consult with accredited consultants specializing in ${detail.speciality} across our hospital network:`}
                doctors={detail.doctors}
                specialityFilter={detail.specialitySlug}
                viewAllHref={specialityBookingEntry(detail.specialitySlug)}
                actionLabel="Book"
              />

              {/* Hospital Centers Carousel (Multi-unit Bangalore & NH Network) */}
              <NearbyCareCentresCarousel
                id="hospitals"
                title="Specialised Care Centers"
                subtitle="Receive multidisciplinary surgical and clinical care across our multiple Bangalore units and accredited centers of excellence:"
                hospitals={detail.hospitals}
                cardVariant="directory"
              />

              {/* Related Blogs, Doctor Explainers & Video Testimonials (2-Column Layout) */}
              <ClinicalMediaSection
                id="media"
                specialitySlug={detail.specialitySlug}
                specialityName={detail.speciality}
                topicTitle={detail.shortTitle}
              />

              {/* Mobile-Only Community Share & 24×7 Care Helpline Companion above FAQ Section */}
              <div className={styles.mobilePreFaqCompanion}>
                <ShareWidget shareTitle={detail.title} />
                <div className={styles.mobilePreFaqDivider} aria-hidden />
                <ContactCareSidebarCard
                  theme="dynamic"
                  enquiryContext={detail.shortTitle}
                  onOpenEnquiry={() => setIsEnquiryOpen(true)}
                />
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
            template="specialist"
            theme="light"
            fluid
            specialityName={detail.speciality}
            reviewer={{
              name: detail.doctors[0]?.name || "Dr. Devi Prasad Shetty",
              designation: detail.doctors[0]?.designation || "Senior Consultant & Head",
              specialty: detail.doctors[0]?.speciality || detail.speciality,
              hospital: detail.doctors[0]?.hospital || "Narayana Institute of Cardiac Sciences, Bengaluru",
              qualifications: "MBBS, MD, DM",
              experience: detail.doctors[0]?.experience || "18+ years of experience",
              image: detail.doctors[0]?.image || "/doctors/doc_vivek.jpg",
              reviewDate: "15 November 2026",
            }}
          />
        </main>
      </div>

      {/* ─── PRE-FOOTER CTA CARD BANNER (UNIVERSAL DESIGN TOKEN) ─────── */}
      <BlogCtaBanner
        title="Need an Expert Second Opinion on a Complex Diagnosis?"
        subtitle="Our institutional clinical boards review imaging, histology, and molecular staging to formulate personalized treatment protocols with transparent care pathways."
        primaryBtn={{
          href: specialityBookingEntry(detail.specialitySlug),
          text: "Book Clinical Consultation",
        }}
        secondaryBtn={{
          onClick: () => setIsEnquiryOpen(true),
          text: "Have a Question? Contact Us",
        }}
        phoneText="Clinical Helpline: 1800 309 0309"
        phoneHref="tel:18003090309"
      />

      <PatientEnquiryModal
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        contextTitle={detail.shortTitle}
      />

      {/* Unified Clinical FAB (Book Consultation, Contact Support, Ask Pulse) */}
      <ClinicalFloatingSideActions
        consultHref={specialityBookingEntry(detail.specialitySlug)}
        consultLabel={"Book\nConsultation"}
        conditionTitle={detail.shortTitle}
        pulseQuery={`I want to know about ${detail.heroTitle}: clinical guidance, diagnosis, and treatment options.`}
        isScrolled={isScrolled}
      />
    </motion.div>
  );
}
