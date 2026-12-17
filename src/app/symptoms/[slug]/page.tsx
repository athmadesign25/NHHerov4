"use client";

import { warmClinicalImage } from "@/lib/clinicalCardImage";
import { getMedhaImages } from "@/data/medhaLibraryImages";
import ProcedureInfographic from "@/components/ui/ProcedureInfographic";
import DetailReadingHero from "@/components/ui/DetailReadingHero";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { specialityBookingEntry } from "@/features/search/specialityBookingEntry";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { AlertTriangle, Link as LinkIcon, PhoneCall, Calendar, Plus, Minus, Check, ShieldAlert, Stethoscope, Share2 } from "lucide-react";
import { getSymptomDetailData, SymptomDetailData } from "@/data/symptomsData";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import SpecialityFAQ from "@/components/ui/SpecialityFAQ";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import {
  ClinicalSummaryBanner,
  ClinicalEditorialFigures,
} from "@/features/clinical-library/components/ui/ClinicalReviewedBySection";
import {
  NearbySpecialistsCarousel,
  NearbyCareCentresCarousel,
} from "@/components/ui/NearbyClinicalCarousels";
import ShareWidget from "@/components/ui/ShareWidget";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import ClinicalAtAGlanceCard from "@/components/ui/ClinicalAtAGlanceCard";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import { useHeroShrink } from "@/lib/useHeroShrink";
import MedicallyReviewedBand, {
  DoctorReviewer,
} from "@/features/clinical-library/components/ui/MedicallyReviewedBand";
import {
  DetailParagraph,
  DetailBulletList,
  DetailNumberedSteps,
  DetailSimpleFactsRow,
} from "@/components/ui/DetailReadingBlocks";
import styles from "./SymptomDetail.module.css";
import CallIcon from "@/components/ui/icons/CallIcon";
import { NH_HELPLINE } from "@/lib/contact";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function SymptomDetailPage({ params }: PageProps) {
  const { slug } = React.use(params);
  const detail: SymptomDetailData = getSymptomDetailData(slug);

  const primaryDoc = detail.doctors[0];
  const reviewerDoctor: DoctorReviewer = {
    name: primaryDoc?.name || "Dr. Devi Prasad Shetty",
    designation: primaryDoc?.designation || "Senior Consultant & Head",
    specialty: primaryDoc?.speciality || detail.speciality,
    hospital: primaryDoc?.hospital || "Narayana Health City, Bengaluru",
    qualifications: "MBBS, MD, DM",
    experience: primaryDoc?.experience || "15+ years of experience",
    image: primaryDoc?.image || "/doctors/doc_vivek.jpg",
    reviewDate: "15 November 2026",
  };

  const [activeSection, setActiveSection] = useState<string>("overview");
  const [copyToast, setCopyToast] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Procedure-style sticky hero inset over clean white reading surface
  const { containerRef: heroShrinkRef, wrapperStyle: heroWrapperStyle, heroMotionStyle, pageMotionStyle } =
    useHeroShrink("detail");

  const statsList = [
    { label: "Emergency Triage", value: "24×7" },
    { label: "Triage Speed", value: "< 15 Min" },
    { label: "Specialities", value: "30+" },
    { label: "Doctor Reviewed", value: "100%" },
  ];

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

  const media = getMedhaImages("symptoms", detail.slug);

  return (
    <motion.div className={styles.detailPageContainer} style={pageMotionStyle}>
      <div ref={heroShrinkRef} data-nav-theme="light" style={heroWrapperStyle}>
        <DetailReadingHero
          style={heroMotionStyle}
          image={warmClinicalImage(detail.heroImage, "hero")}
          imageAlt={detail.heroCaption}
          warmPhoto
          parent={{ label: "Symptoms", href: "/symptoms" }}
          title={detail.heroTitle}
          currentLabel={detail.shortTitle}
          introduction={detail.leadParagraph || detail.heroSubtitle}
          primaryAction={{ label: "Consult Specialist", href: `/doctors?speciality=${encodeURIComponent(detail.specialitySlug)}` }}
          metrics={statsList}
        />
      </div>

      <DetailStickyBreadcrumb
        currentTitle={detail.shortTitle}
        parentLabel="Symptoms"
        parentHref="/symptoms"
        motionKey={`symptom-sticky-breadcrumb-${detail.slug}`}
      />

      {/* ─── MAIN CONTENT BODY ON PURE WHITE READING SURFACE ────────── */}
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
                aria-label="Share this guide"
              >
                <Share2 size={13} />
                <span>Share</span>
              </button>

              {/* Standardized Share widget */}
              <ShareWidget shareTitle={detail.title} title="Share with your community!" />

              {/* 24×7 Care Helpline Contact Companion (Below Share on Index Side) */}
              <ContactCareSidebarCard
                subtitle="Toll-free doctor appointment & triage"
                theme="dynamic"
              />

              {/* Compact On-Demand Feedback Widget */}
              <GuideFeedbackWidget guideType="symptom guide" theme="dynamic" />
            </aside>

            {/* Reading Content Focus Canvas */}
            <div className={styles.contentFocusCanvas}>
              {/* SECTION: Overview & 4-5 Line Clinical Summary */}
              <section id="overview" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Clinical Overview</h2>
                <ClinicalSummaryBanner
                  eyebrow={`${detail.speciality} · Symptom Triage Summary`}
                  summary={`${detail.leadParagraph} Prompt evaluation by a ${detail.metrics.specialist} helps differentiate benign triggers from high-priority medical conditions requiring rapid diagnostic workup (${detail.metrics.diagnosticTurnaround}) and targeted intervention.`}
                  reviewerName={detail.doctors[0]?.name || "Dr. Devi Prasad Shetty"}
                  theme="dynamic"
                />
                <DetailSimpleFactsRow
                  items={[
                    { label: "Affected System", value: detail.speciality },
                    { label: "Clinical Priority", value: detail.urgencyLevel },
                    { label: "Consultation", value: detail.metrics.specialist },
                  ]}
                />
              </section>

              {/* SECTION: Red-Flag Emergency Signs */}
              <section id="emergency-warning" className={styles.contentSection}>
                <div className={styles.emergencyAlertBanner}>
                  <div className={styles.alertHeader}>
                    <ShieldAlert size={20} className={styles.alertIcon} />
                    <h2 className={styles.alertTitle}>Red-Flag Warning Signs (Seek Immediate Emergency Care)</h2>
                  </div>
                  <p className={styles.alertSub}>
                    If you or a loved one experience any of the following critical warning signs, proceed immediately to the nearest Narayana Health emergency department or call our 24×7 emergency team:
                  </p>
                  <div className={styles.emergencyActionRow}>
                    <a
                      href={NH_HELPLINE.href}
                      className={styles.emergencyCallCta}
                      aria-label={`Call 24×7 Emergency Helpline ${NH_HELPLINE.number}`}
                    >
                      <CallIcon className={styles.emergencyCallIcon} aria-hidden="true" />
                      <span className={styles.emergencyDesktopLabel}>{NH_HELPLINE.number}</span>
                      <span className={styles.emergencyMobileLabel}>Call Emergency 24×7</span>
                    </a>
                  </div>
                  <ul className={styles.alertList}>
                    {detail.emergencySigns.map((sign, idx) => (
                      <li key={idx} className={styles.alertListItem}>
                        <AlertTriangle size={15} className={styles.alertBulletIcon} />
                        <span>{sign}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <ProcedureInfographic image={media?.panels["emergency-warning"]} />
              </section>

              {/* SECTION: Common Causes */}
              <section id="causes" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Common Medical Causes</h2>
                <DetailParagraph spaceAfter>
                  A symptom can result from localized organ distress or complex systemic conditions. Our consultants systematically differentiate between benign triggers and conditions requiring medical or surgical intervention:
                </DetailParagraph>
                <div className={styles.clinicalReadingList}>
                  {detail.causes.map((cause, idx) => (
                    <div key={idx} className={styles.clinicalReadingItem}>
                      <h3 className={styles.clinicalItemTitle}>{cause.name}</h3>
                      <DetailParagraph>{cause.desc}</DetailParagraph>
                    </div>
                  ))}
                </div>
                <ProcedureInfographic image={media?.panels["causes"]} />
              </section>

              {/* SECTION: When to Consult */}
              <section id="when-to-consult" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>When to Consult a Specialist</h2>
                <DetailParagraph spaceAfter>
                  Even in the absence of acute emergency red flags, early specialist consultation prevents disease progression. Schedule an outpatient appointment if:
                </DetailParagraph>
                <DetailBulletList items={detail.whenToSeekCare} marginTop="sm" />
              </section>

              {/* SECTION: Diagnostic Pathway */}
              <section id="diagnostic-pathway" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Evidence-Based Diagnostic Pathway</h2>
                <DetailParagraph spaceAfter>
                  At Narayana Health, precision diagnostics rapidly differentiate etiologies to establish targeted treatment plans without unnecessary delays:
                </DetailParagraph>
                <DetailNumberedSteps
                  steps={detail.diagnosticPath.map((step) => ({
                    title: step.title,
                    description: step.desc,
                  }))}
                />

                <ClinicalEditorialFigures
                  items={media?.figures ?? [
                    {
                      src: warmClinicalImage(detail.heroImage, "hero"),
                      alt: detail.heroCaption ?? `${detail.shortTitle} clinical triage`,
                      caption: detail.heroCaption ?? `Clinical Triage & Differential Evaluation · ${detail.shortTitle}`,
                    },
                    ...(detail.figureImage ? [{
                      src: detail.figureImage,
                      alt: detail.figureCaption ?? `${detail.shortTitle} diagnostic workup`,
                      caption: detail.figureCaption ?? `Rapid Diagnostic Imaging & Biomarker Profiling (${detail.speciality})`,
                    }] : []),
                  ]}
                />
                <ProcedureInfographic image={media?.panels["diagnostic-pathway"]} />
              </section>

              {/* SECTION: Recommended Specialists Carousel (Modular & Softened Gradient) */}
              <NearbySpecialistsCarousel
                id="specialists"
                title="Consult Senior Specialists"
                subtitle={`Meet accredited senior consultants specializing in ${detail.speciality} across the Narayana Health network:`}
                doctors={detail.doctors}
                specialityFilter={detail.specialitySlug}
                actionLabel="Book"
              />

              {/* Hospital Centers Carousel (Multi-unit Bangalore & NH Network) */}
              <NearbyCareCentresCarousel
                id="hospitals"
                title="Specialised Care Centers"
                subtitle="Receive multidisciplinary emergency and clinical care across our multiple Bangalore units and tertiary centers:"
                hospitals={detail.hospitals}
                cardVariant="directory"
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

          {/* Medically Reviewed by Verified Clinical Panel Band */}
          <MedicallyReviewedBand
            id="medically-reviewed-by"
            theme="light"
            fluid
            specialityName={detail.speciality}
            reviewer={reviewerDoctor}
          />
        </main>
      </div>

      {/* ─── PRE-FOOTER CTA CARD BANNER (UNIVERSAL DESIGN TOKEN) ─────── */}
      <BlogCtaBanner
        noPaddingTop
        title="Experiencing Severe or Sudden Symptoms?"
        subtitle="Don't ignore critical warning signs. Our emergency care units and rapid triage helpline are available 24×7 with state-of-the-art ambulances, cath labs, and trauma specialists."
        primaryBtn={{
          href: specialityBookingEntry(detail.specialitySlug),
          text: "Consult a Specialist Now",
        }}
        secondaryBtn={{
          href: "/treatments",
          text: "Explore Treatments",
        }}
        phoneText="Emergency Helpline: 1800 309 0309"
        phoneHref="tel:18003090309"
      />

      {/* Unified Clinical FAB (Book Consultation, Contact Support, Ask Pulse) */}
      <ClinicalFloatingSideActions
        consultHref={specialityBookingEntry(detail.specialitySlug)}
        consultLabel={"Book\nConsultation"}
        conditionTitle={detail.shortTitle}
        pulseQuery={`I want to know about symptoms of ${detail.heroTitle}: possible causes, emergency signs, and consultation options.`}
        isScrolled={isScrolled}
      />
    </motion.div>
  );
}
