"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { specialityBookingEntry } from "@/features/search/specialityBookingEntry";
import { motion, AnimatePresence } from "framer-motion";
import { useHeroShrink } from "@/lib/useHeroShrink";
import {
  Link as LinkIcon,
  PhoneCall,
  Plus,
  Minus,
  Check,
  Share2
} from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import RollingNumber from "@/components/ui/RollingNumber";
import MobileRollingStats from "@/components/ui/MobileRollingStats";
import { getDiseaseDetailData, DiseaseDetailData } from "@/data/diseasesData";
import { HospitalCard } from "@/components/ui/HospitalCarousel";
import carouselStyles from "@/components/ui/HospitalCarousel.module.css";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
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
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import ClinicalAtAGlanceCard from "@/components/ui/ClinicalAtAGlanceCard";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import styles from "./DiseaseDetail.module.css";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function DiseaseDetailPage({ params }: PageProps) {
  const { slug } = React.use(params);
  const detail: DiseaseDetailData = getDiseaseDetailData(slug);

  const [activeSection, setActiveSection] = useState<string>("overview");
  const [copyToast, setCopyToast] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // CoE-style sticky hero inset over clean white reading surface
  const { containerRef: heroShrinkRef, wrapperStyle: heroWrapperStyle, heroMotionStyle, pageMotionStyle } =
    useHeroShrink("detail");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      setIsScrolled(scrollPos > 320);

      const sections = detail.toc.map((item) => document.getElementById(item.id)).filter(Boolean);
      const scrollPosition = scrollPos + 200;

      for (let i = sections.length - 1; i >= 0; i--) {
        const sec = sections[i];
        if (sec && sec.offsetTop <= scrollPosition) {
          setActiveSection(sec.id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [detail.toc]);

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

  return (
    <motion.div
      className={styles.detailPageContainer}
      style={pageMotionStyle}
    >
      {/* ─── DETAIL HERO (STICKY INSET SHRINK OVER WHITE READING SURFACE) ───── */}
      <div ref={heroShrinkRef} data-nav-theme="light" style={heroWrapperStyle}>
        <motion.section
          className={`${styles.detailHero} ${styles.detailHeroV2}`}
          data-nav-theme="dark"
          style={heroMotionStyle}
        >
          <div className={styles.stationaryCanvas} aria-hidden="true">
            <motion.div
              className={styles.stationaryMotionWrapper}
              initial={{ scale: 1.12, opacity: 0.5 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <Image
                src={detail.heroImage}
                alt=""
                fill
                priority
                sizes="100vw"
                className={styles.stationaryImage}
              />
            </motion.div>
            <div className={styles.stationaryCanvasOverlay} />
          </div>

          <div className={styles.heroBgOverlay} />

          <div className={styles.heroInner}>
            <motion.div
              className={styles.heroLeftCol}
              initial={{ opacity: 0, scale: 0.97, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className={styles.breadcrumbsWrapper}>
                <Breadcrumbs
                  items={[
                    { label: "Home", href: "/" },
                    { label: "Diseases & Conditions", href: "/diseases" },
                    { label: detail.shortTitle },
                  ]}
                  theme="dark"
                />
              </div>

              <div className={styles.heroEyebrow}>
                {detail.speciality} &bull; {detail.stageOrType}
              </div>

              <h1 className={styles.heroMainTitle}>
                {detail.heroTitle}
              </h1>

              {(detail.leadParagraph || detail.heroSubtitle) && (
                <p className={styles.heroSubTitle}>
                  {detail.leadParagraph || detail.heroSubtitle}
                </p>
              )}

              <div className={styles.heroActionsRow}>
                <Link
                  href={specialityBookingEntry(detail.specialitySlug)}
                  className={styles.heroPrimaryBtn}
                >
                  <span>Consult Specialist</span>
                </Link>
              </div>

              <MobileRollingStats
                items={[
                  { staticValue: detail.metrics.stage, label: "Clinical Staging" },
                  { staticValue: detail.metrics.clinicalSafety, label: "Clinical Safety" },
                  { staticValue: detail.metrics.treatmentApproach, label: "Care Model" },
                  { staticValue: "Top Tier", label: "Institutional Center" },
                ]}
              />
            </motion.div>

            {/* Bottom Hero Metrics (Matching CSR Hero) */}
            <motion.div
              className={styles.metricsBottomWrap}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className={styles.statsGrid}>
                <div className={styles.statBlock}>
                  <span className={styles.statNumber}>
                    <RollingNumber value={detail.metrics.stage} />
                  </span>
                  <span className={styles.statLabel}>Clinical Staging</span>
                </div>
                <div className={styles.statBlock}>
                  <span className={styles.statNumber}>
                    <RollingNumber value={detail.metrics.clinicalSafety} />
                  </span>
                  <span className={styles.statLabel}>Clinical Safety</span>
                </div>
                <div className={styles.statBlock}>
                  <span className={styles.statNumber}>
                    <RollingNumber value={detail.metrics.treatmentApproach} />
                  </span>
                  <span className={styles.statLabel}>Care Model</span>
                </div>
                <div className={styles.statBlock}>
                  <span className={styles.statNumber}>
                    <RollingNumber value="Top Tier" />
                  </span>
                  <span className={styles.statLabel}>Institutional Center</span>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.section>
      </div>

      <DetailStickyBreadcrumb
        currentTitle={detail.shortTitle}
        parentLabel="Diseases & Conditions"
        motionKey={`disease-sticky-breadcrumb-${detail.slug}`}
      />

      {/* ─── MAIN CONTENT BODY ────────────────────────────────────────────── */}
      <div
        className={`${styles.readingExperienceWrapper} ${styles.readingExperienceWrapperV2}`}
        data-nav-theme="light"
      >
        <main className={styles.mainLayoutContainer}>
          {/* Full-width Clinical Pathway Banner positioned above the Two-Column Index */}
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
                <div className={styles.quickFactsGrid}>
                  <div className={styles.factCard}>
                    <span className={styles.factCardLabel}>Speciality</span>
                    <span className={styles.factCardVal}>{detail.speciality}</span>
                  </div>
                  <div className={styles.factCard}>
                    <span className={styles.factCardLabel}>Staging / Variant</span>
                    <span className={styles.factCardVal}>{detail.stageOrType}</span>
                  </div>
                  <div className={styles.factCard}>
                    <span className={styles.factCardLabel}>Care Approach</span>
                    <span className={styles.factCardVal}>{detail.metrics.treatmentApproach}</span>
                  </div>
                </div>
              </section>

              {/* SECTION: Symptoms */}
              {/* SECTION: Symptoms */}
              <section id="symptoms" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Signs &amp; Symptoms</h2>
                <p className={styles.sectionLeadText}>
                  Recognizing the clinical manifestations of {detail.shortTitle} allows for early intervention and better preservation of functional health:
                </p>
                <ul className={styles.symptomsChecklist}>
                  {detail.symptoms.map((symp, idx) => (
                    <li key={idx} className={styles.symptomCheckRow}>
                      <span className={styles.symptomCheckText}>{symp}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* SECTION: Causes & Risk Factors */}
              <section id="risk-factors" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Causes &amp; Risk Factors</h2>
                <p className={styles.sectionLeadText}>
                  Epidemiological and genetic factors play a significant role in the onset of this condition. Our specialists evaluate patient-specific risk profiles:
                </p>
                <div className={styles.clinicalReadingList}>
                  {detail.riskFactors.map((rf, idx) => (
                    <div key={idx} className={styles.clinicalReadingItem}>
                      <h3 className={styles.clinicalItemTitle}>{rf.factor}</h3>
                      <p className={styles.clinicalItemDesc}>{rf.desc}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* SECTION: Diagnostic Protocols */}
              <section id="diagnostics" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Diagnostic Protocols</h2>
                <p className={styles.sectionLeadText}>
                  Narayana Health leverages cutting-edge radiology and laboratory diagnostics to stage the disease with precision:
                </p>
                <div className={styles.protocolsList}>
                  {detail.diagnosticSteps.map((step, idx) => (
                    <div key={idx} className={styles.protocolRow}>
                      <span className={styles.protocolNum}>{String(idx + 1).padStart(2, "0")}</span>
                      <div className={styles.protocolContent}>
                        <h3 className={styles.protocolTitle}>{step.title}</h3>
                        <p className={styles.protocolDesc}>{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <ClinicalEditorialFigures
                  items={[
                    {
                      src: detail.heroImage || "/images/procedures/procedure_mri.png",
                      alt: `${detail.shortTitle} clinical overview`,
                      caption: `Pathophysiology & Clinical Assessment · ${detail.shortTitle}`,
                    },
                    {
                      src: "/images/procedures/procedure_mri.png",
                      alt: `${detail.shortTitle} diagnostic imaging`,
                      caption: `High-Resolution Diagnostic Staging & Multidisciplinary Review (${detail.speciality})`,
                    },
                  ]}
                />
              </section>

              {/* SECTION: Treatment Protocols */}
              <section id="treatments" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Evidence-Based Treatment Protocols</h2>
                <p className={styles.sectionLeadText}>
                  Depending on staging and patient health, our multidisciplinary teams offer advanced medical, catheter-based, and surgical options:
                </p>
                <div className={styles.treatmentsList}>
                  {detail.treatmentOptions.map((treat, idx) => (
                    <div key={idx} className={styles.treatmentReadingItem}>
                      <h3 className={styles.clinicalItemTitle}>{treat.title}</h3>
                      <p className={styles.clinicalItemDesc}>{treat.desc}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* SECTION: Recommended Specialists Carousel (Modular & Softened Gradient) */}
              <NearbySpecialistsCarousel
                id="specialists"
                title="Consult Senior Specialists"
                subtitle={`Consult with accredited consultants specializing in ${detail.speciality} across our hospital network:`}
                doctors={detail.doctors}
                specialityFilter={detail.specialitySlug}
                actionLabel="Book"
              />

              {/* SECTION: FAQs */}
              <section id="faqs" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Frequently Asked Questions</h2>
                <SpecialityFAQ faqs={detail.faqs} theme="light" fluid />
              </section>

              {/* Hospital Centers Carousel (Multi-unit Bangalore & NH Network) */}
              <NearbyCareCentresCarousel
                id="hospitals"
                title="Specialised Care Centers"
                subtitle="Receive multidisciplinary surgical and clinical care across our multiple Bangalore units and accredited centers of excellence:"
                hospitals={detail.hospitals}
              />
            </div>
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
        eyebrow="MULTIDISCIPLINARY TUMOR & HEART BOARDS"
        title="Need an Expert Second Opinion on a Complex Diagnosis?"
        subtitle="Our institutional clinical boards review imaging, histology, and molecular staging to formulate personalized treatment protocols with transparent care pathways."
        primaryBtn={{
          href: specialityBookingEntry(detail.specialitySlug),
          text: "Book Clinical Consultation",
        }}
        secondaryBtn={{
          href: "/treatments",
          text: "Explore Treatments",
        }}
        phoneText="Clinical Helpline: 1800 309 0309"
        phoneHref="tel:18003090309"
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
