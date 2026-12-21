"use client";

import { warmClinicalImage } from "@/lib/clinicalCardImage";
import { getMedhaImages } from "@/data/medhaLibraryImages";
import DetailReadingHero from "@/components/ui/DetailReadingHero";
import { healthCatalogueEntry } from "@/lib/healthCatalogueEntry";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { specialityBookingEntry } from "@/features/search/specialityBookingEntry";
import { motion, AnimatePresence } from "framer-motion";
import { useHeroShrink } from "@/features/clinical-library/lib/useHeroShrink";
import { normalizeHeroMetricValue } from "@/lib/heroMetrics";
import FeaturedDoctorsSection from "@/components/ui/FeaturedDoctorsSection";
import {
  Link as LinkIcon,
  PhoneCall,
  Plus,
  Minus,
  Share2,
  ArrowUpRight,
  CheckCircle2,
  Check,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { getProcedureDetailData, ProcedureDetailData } from "@/data/procedureDetailGenerator";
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
import ProfileShare from "@/components/ui/profile/ProfileShare";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import PatientEnquiryModal from "@/components/ui/PatientEnquiryModal";
import ProcedureInfographic from "@/components/ui/ProcedureInfographic";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import ClinicalAtAGlanceCard from "@/components/ui/ClinicalAtAGlanceCard";
import { DetailParagraph, DetailBulletList, DetailNumberedSteps, DetailSimpleFactsRow } from "@/components/ui/DetailReadingBlocks";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import styles from "./ProcedureDetail.module.css";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function ProcedureDetailPage({ params }: PageProps) {
  const { slug } = React.use(params);

  // Dynamically resolve clinical procedure data tailored to this exact procedure
  const detail: ProcedureDetailData = getProcedureDetailData(slug);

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
    {
      value: normalizeHeroMetricValue(detail.metrics.successRate, "rate", "97%"),
      label: "Success Rate",
    },
    {
      value: normalizeHeroMetricValue(detail.metrics.duration, "duration", "1–3 Hrs"),
      label: "Duration",
    },
    {
      value: normalizeHeroMetricValue(detail.metrics.hospitalStay, "stay", "2–5 Days"),
      label: "Typical Stay",
    },
    {
      value: normalizeHeroMetricValue(detail.metrics.recoveryTime, "recovery", "2–4 Wks"),
      label: "Recovery Period",
    },
  ];

  const media = getMedhaImages("procedures", detail.slug);

  return (
    <motion.div
      className={styles.detailPageContainer}
      style={pageMotionStyle}
    >
      {/* ─── DETAIL HERO (MATCHING SPECIALTY HERO ARCHITECTURE WITH IMAGE CANVAS) ───── */}
      <div ref={heroShrinkRef} data-nav-theme="light" style={heroWrapperStyle}>
        <DetailReadingHero
          style={heroMotionStyle}
          image={warmClinicalImage(detail.heroImage, "hero")}
          mobileImage={detail.phoneImage}
          imageAlt={detail.heroCaption}
          /* Every procedure hero is a warm NH-palette photo, including the ones kept outside the clinical library. */
          warmPhoto
          parent={{ label: "Treatments & Procedures", href: "/treatments" }}
          title={detail.heroTitle}
          currentLabel={detail.shortTitle}
          introduction={detail.leadParagraph || detail.heroSubtitle}
          primaryAction={{ label: "Book Consultation", href: `/doctors?speciality=${encodeURIComponent(detail.speciality)}` }}
          metrics={statsList}
        />
      </div>

      <DetailStickyBreadcrumb
        currentTitle={detail.shortTitle}
        parentLabel="Treatments & Procedures"
        parentHref="/treatments"
        motionKey={`proc-sticky-breadcrumb-${detail.slug}`}
      />

      {/* ─── MAIN CONTENT BODY ON PURE WHITE READING SURFACE ────────── */}
      <div
        className={`${styles.readingExperienceWrapper} ${styles.readingExperienceWrapperV2}`}
        data-nav-theme="light"
      >
        <FeaturedDoctorsSection
          doctors={detail.topDoctors ?? []}
          dependencyKey={slug}
          subtitle={`Senior Narayana Health clinicians answering patient queries, providing second opinions, and performing advanced ${detail.shortTitle.toLowerCase()} procedures.`}
          viewAllHref={specialityBookingEntry(detail.specialitySlug)}
          viewAllAriaLabel={`View all ${detail.shortTitle} doctors`}
        />
        <main className={styles.mainLayoutContainer}>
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
              <ContactCareSidebarCard
                theme="dynamic"
                enquiryContext={detail.shortTitle}
                onOpenEnquiry={() => setIsEnquiryOpen(true)}
              />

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

                <DetailSimpleFactsRow items={[
                  { label: "Procedure duration", value: detail.metrics.duration },
                  { label: "Hospital stay", value: detail.metrics.hospitalStay },
                  { label: "Recovery time", value: detail.metrics.recoveryTime },
                ]} />

                {/* Clean Clinical Figure (No nested cards or duplicate metrics) */}
                <div className={styles.clinicalFigureContainer}>
                  <Image
                    src={media?.figures[0].src ?? warmClinicalImage(detail.heroImage, "hero")}
                    alt={media?.figures[0].alt ?? `${detail.title} clinical reference`}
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
                <h2 className={styles.mainSectionTitle}>
                  {detail.whatIsIt.title}
                </h2>
                <DetailParagraph spaceAfter>
                  {detail.whatIsIt.description}
                </DetailParagraph>
                <div className={styles.keyPointsCard}>
                  <DetailBulletList items={detail.whatIsIt.keyPoints} marginTop="none" />
                </div>
                <ProcedureInfographic image={media?.panels["what-is-it"] ?? detail.infographics?.anatomy} />
              </section>

              {/* 3. Clickable Symptoms & Warning Signs (Interactive Triage Signal List) */}
              <section id="symptoms" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>
                  {detail.symptoms.title}
                </h2>
                <DetailParagraph spaceAfter>
                  {detail.symptoms.description}
                </DetailParagraph>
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
                <DetailParagraph spaceAfter>
                  {detail.whoNeedsCare.description}
                </DetailParagraph>
                <div className={styles.conditionDossierContainer}>
                  {detail.whoNeedsCare.conditions.map((item, i) => (
                    <div key={i} className={styles.conditionDossierRow}>
                      <div className={styles.conditionDossierBody}>
                        <h4 className={styles.conditionDossierTitle}>{item.name}</h4>
                        <DetailParagraph>{item.desc}</DetailParagraph>
                      </div>
                    </div>
                  ))}
                </div>
                <ProcedureInfographic image={media?.panels["who-needs-care"] ?? detail.infographics?.symptoms} />
              </section>

              {/* 5. When Is It Recommended? */}
              <section id="when-recommended" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>
                  {detail.whenRecommended.title}
                </h2>
                <DetailParagraph spaceAfter>
                  {detail.whenRecommended.description}
                </DetailParagraph>
                <DetailBulletList items={detail.whenRecommended.recommendations} marginTop="md" />
                <ProcedureInfographic image={media?.panels["when-recommended"] ?? detail.infographics?.riskFactors} />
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
                <ProcedureInfographic image={media?.panels["eligibility"] ?? detail.infographics?.diagnosis} />
              </section>

              {/* 7. Surgical Approach & Steps */}
              <section id="surgical-procedure" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>
                  {detail.approach.title}
                </h2>
                <DetailParagraph spaceAfter>
                  {detail.approach.description}
                </DetailParagraph>

                {/* Clean Editorial Step Sequence (Shared CMS Numbered Steps) */}
                <DetailNumberedSteps
                  steps={detail.approach.steps.map((st) => ({
                    title: st.title,
                    description: st.desc,
                  }))}
                />

                <ClinicalEditorialFigures
                  items={media?.figures ?? [
                    {
                      src: warmClinicalImage(detail.heroImage, "hero"),
                      alt: detail.heroCaption ?? `${detail.shortTitle} surgical suite`,
                      caption: detail.heroCaption ?? `Advanced Surgical & Interventional Suite · Precision ${detail.speciality} Care at Narayana Health`,
                    },
                    ...(detail.figureImage ? [{
                      src: detail.figureImage,
                      alt: detail.figureCaption ?? `${detail.shortTitle} pre-operative imaging`,
                      caption: detail.figureCaption ?? "High-Resolution Pre-Procedure Diagnostic Mapping & 3D Navigation",
                    }] : []),
                  ]}
                />
              </section>

              {/* 8. Recovery Care & Milestones */}
              <section id="recovery-care" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>
                  {detail.recoveryCare.title}
                </h2>
                <ProcedureInfographic image={media?.panels["recovery-care"] ?? detail.infographics?.treatment} />
                <DetailParagraph spaceAfter>
                  {detail.recoveryCare.description}
                </DetailParagraph>

                <DetailBulletList items={detail.recoveryCare.highlights} marginTop="sm" />

                {/* Clean Unified Recovery Milestones Track (Same red 01-04 component as Surgical Approach) */}
                <DetailNumberedSteps
                  headerTitle="Clinical Recovery Milestones"
                  steps={[
                    {
                      title: "ICU Protocol",
                      subtitle: "Days 1 - 3",
                      description: "Continuous hemodynamic monitoring, organ perfusion, and vital stability.",
                    },
                    {
                      title: "Step-Down Ward",
                      subtitle: "Days 4 - 10",
                      description: "Bedside ambulation, respiratory therapy, and gradual diet reintroduction.",
                    },
                    {
                      title: "Home Transition",
                      subtitle: "Weeks 2 - 4",
                      description: "Discharge protocol, scheduled telehealth reviews, and progressive mobility pacing.",
                    },
                    {
                      title: "Active Recovery",
                      subtitle: "Month 3+",
                      description: "Resumption of daily work routines, cardiac/physical rehab, and periodic follow-up.",
                    },
                  ]}
                />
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
                viewAllHref={specialityBookingEntry(detail.specialitySlug)}
                actionLabel="Book"
              />

              {/* 11. Equipped Hospitals & Care Centres Carousel (Multi-unit Bangalore & NH Network) */}
              <NearbyCareCentresCarousel
                id="hospitals"
                title="Equipped Surgical Centres & Clinics"
                subtitle="Advanced tertiary hospitals and multispeciality clinical centres across Bangalore and the Narayana Health network equipped with hybrid cath labs and 24×7 critical care."
                hospitals={detail.hospitals}
                cardVariant="directory"
              />

              {/* 12. Related Blogs, Doctor Explainers & Video Testimonials (2-Column Layout) */}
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

              {/* 12. FAQs Accordion */}
              <section id="faqs" className={styles.sectionBlock}>
                <h2 className={styles.mainSectionTitle}>Frequently Asked Questions</h2>
                <SpecialityFAQ faqs={detail.faqs} theme="light" fluid />
              </section>
            </article>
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
              qualifications: "MBBS, MS, MCh",
              experience: detail.doctors[0]?.experience || "20+ years of experience",
              image: detail.doctors[0]?.image || "/doctors/doc_vivek.jpg",
              reviewDate: "15 November 2026",
            }}
          />
        </main>
      </div>

      {/* ─── PRE-FOOTER CTA CARD BANNER (UNIVERSAL DESIGN TOKEN) ─────── */}
      <BlogCtaBanner
        noPaddingTop
        title="Looking for a Surgical Second Opinion or Cost Estimate?"
        subtitle="Our senior surgical boards review complex diagnoses, imaging reports, and recommend minimally invasive surgical alternatives with transparent, all-inclusive pricing."
        primaryBtn={{
          href: specialityBookingEntry(detail.specialitySlug),
          text: "Book Procedure Consultation",
        }}
        secondaryBtn={{
          onClick: () => setIsEnquiryOpen(true),
          text: "Have a Question? Contact Us",
        }}
        phoneText="Surgical Helpline: 1800 309 0309"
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
        pulseQuery={`I want to know about ${detail.title}: procedure details, eligibility, and expected recovery.`}
        isScrolled={isScrolled}
      />
    </motion.div>
  );
}
