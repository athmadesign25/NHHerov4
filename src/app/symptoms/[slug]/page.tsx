"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Link as LinkIcon,
  PhoneCall,
  ArrowUpRight,
  Calendar,
  Plus,
  Minus,
  Check,
  ShieldAlert,
  Stethoscope,
  Share2
} from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import RollingNumber from "@/components/ui/RollingNumber";
import { getSymptomDetailData, SymptomDetailData } from "@/data/symptomsData";
import { HospitalCard } from "@/components/ui/HospitalCarousel";
import carouselStyles from "@/components/ui/HospitalCarousel.module.css";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import SpecialityFAQ from "@/components/ui/SpecialityFAQ";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import {
  ClinicalSummaryBanner,
  ClinicalEditorialFigures,
} from "@/components/ui/ClinicalReviewedBySection";
import {
  NearbySpecialistsCarousel,
  NearbyCareCentresCarousel,
} from "@/components/ui/NearbyClinicalCarousels";
import ShareWidget from "@/components/ui/ShareWidget";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import ClinicalAtAGlanceCard from "@/components/ui/ClinicalAtAGlanceCard";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { useHeroShrink } from "@/lib/useHeroShrink";
import MedicallyReviewedBand, {
  DoctorReviewer,
} from "@/components/ui/MedicallyReviewedBand";
import styles from "./SymptomDetail.module.css";
import { specialityBookingEntry } from "@/features/search/specialityBookingEntry";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function SymptomDetailPage({ params }: PageProps) {
  const { slug } = React.use(params);
  const detail: SymptomDetailData = getSymptomDetailData(slug);

  const primaryDoc = detail.doctors[0];
  const reviewerDoctor: DoctorReviewer = {
    name: "Dr. Ravi Prakash",
    designation: "Consultant Neurologist",
    specialty: "Neurology & Brain Health",
    image: "/assets/doctor_1.png",
    reviewDate: "November 2026",
  };

  const [activeSection, setActiveSection] = useState<string>("overview");
  const [copyToast, setCopyToast] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Procedure-style sticky hero inset over clean white reading surface
  const { containerRef: heroShrinkRef, wrapperStyle: heroWrapperStyle, heroMotionStyle, pageMotionStyle } =
    useHeroShrink("detail");

  const statsList = [
    { label: "Clinical Urgency", value: detail.metrics.urgency },
    { label: "Recommended Specialist", value: detail.metrics.specialist },
    { label: "Triaging Speed", value: detail.metrics.diagnosticTurnaround },
    { label: "Emergency Centers", value: detail.metrics.hospitalNetwork },
  ].filter((s) => Boolean(s.value));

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
    <div className={styles.detailPageContainer}>
      <div ref={heroShrinkRef} style={heroWrapperStyle}>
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
                      { label: "Symptoms", href: "/symptoms" },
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

                {/* Actions: Primary CTA Button (Text only, matching heroButton) */}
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
                    Consult Specialist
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
            </aside>

            {/* Reading Content Focus Canvas */}
            <div className={styles.contentFocusCanvas}>
              {/* Minimal Non-Intrusive Clinical Action Pathway Strip */}
              <ClinicalAtAGlanceCard
                bookingHref="/book-an-appointment"
                secondOpinionHref="/book-an-appointment?flow=second-opinion"
                theme="dynamic"
              />

              {/* SECTION: Overview & 4-5 Line Clinical Summary */}
              <section id="overview" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Clinical Overview</h2>
                <ClinicalSummaryBanner
                  eyebrow={`${detail.speciality} · Symptom Triage Summary`}
                  summary={`${detail.leadParagraph} Prompt evaluation by a ${detail.metrics.specialist} helps differentiate benign triggers from high-priority medical conditions requiring rapid diagnostic workup (${detail.metrics.diagnosticTurnaround}) and targeted intervention.`}
                  reviewerName={detail.doctors[0]?.name || "Dr. Devi Prasad Shetty"}
                  theme="dynamic"
                />
                <div className={styles.quickFactsGrid}>
                  <div className={styles.factCard}>
                    <span className={styles.factCardLabel}>Affected System</span>
                    <span className={styles.factCardVal}>{detail.speciality}</span>
                  </div>
                  <div className={styles.factCard}>
                    <span className={styles.factCardLabel}>Clinical Priority</span>
                    <span className={styles.factCardVal}>{detail.urgencyLevel}</span>
                  </div>
                  <div className={styles.factCard}>
                    <span className={styles.factCardLabel}>Consultation</span>
                    <span className={styles.factCardVal}>{detail.metrics.specialist}</span>
                  </div>
                </div>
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
                  <div style={{ marginBottom: "14px" }}>
                    <a
                      href="tel:18003090309"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "9px 16px",
                        borderRadius: "8px",
                        background: "#dc2626",
                        color: "#ffffff",
                        fontSize: "13px",
                        fontWeight: 700,
                        textDecoration: "none",
                      }}
                    >
                      <PhoneCall size={14} />
                      <span>Call Emergency 24×7</span>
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
              </section>

              {/* SECTION: Common Causes */}
              <section id="causes" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Common Medical Causes</h2>
                <p className={styles.sectionLeadText}>
                  A symptom can result from localized organ distress or complex systemic conditions. Our consultants systematically differentiate between benign triggers and conditions requiring medical or surgical intervention:
                </p>
                <div className={styles.clinicalReadingList}>
                  {detail.causes.map((cause, idx) => (
                    <div key={idx} className={styles.clinicalReadingItem}>
                      <h3 className={styles.clinicalItemTitle}>{cause.name}</h3>
                      <p className={styles.clinicalItemDesc}>{cause.desc}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* SECTION: When to Consult */}
              <section id="when-to-consult" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>When to Consult a Specialist</h2>
                <p className={styles.sectionLeadText}>
                  Even in the absence of acute emergency red flags, early specialist consultation prevents disease progression. Schedule an outpatient appointment if:
                </p>
                <div className={styles.symptomsChecklist}>
                  {detail.whenToSeekCare.map((item, idx) => (
                    <div key={idx} className={styles.symptomCheckRow}>
                      <CheckCircle2 size={18} className={styles.symptomCheckIcon} />
                      <span className={styles.symptomCheckText}>{item}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* SECTION: Diagnostic Pathway */}
              <section id="diagnostic-pathway" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Evidence-Based Diagnostic Pathway</h2>
                <p className={styles.sectionLeadText}>
                  At Narayana Health, precision diagnostics rapidly differentiate etiologies to establish targeted treatment plans without unnecessary delays:
                </p>
                <div className={styles.protocolsList}>
                  {detail.diagnosticPath.map((step, idx) => (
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
                      alt: `${detail.shortTitle} clinical triage`,
                      caption: `Clinical Triage & Differential Evaluation · ${detail.shortTitle}`,
                    },
                    {
                      src: "/images/procedures/procedure_mri.png",
                      alt: `${detail.shortTitle} diagnostic workup`,
                      caption: `Rapid Diagnostic Imaging & Biomarker Profiling (${detail.speciality})`,
                    },
                  ]}
                />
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

              {/* SECTION: FAQs */}
              <section id="faqs" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Frequently Asked Questions</h2>
                <SpecialityFAQ faqs={detail.faqs} theme="light" fluid />
              </section>

              {/* Hospital Centers Carousel (Multi-unit Bangalore & NH Network) */}
              <NearbyCareCentresCarousel
                id="hospitals"
                title="Specialised Care Centers"
                subtitle="Receive multidisciplinary emergency and clinical care across our multiple Bangalore units and tertiary centers:"
                hospitals={detail.hospitals}
              />
            </div>
          </div>

          {/* Medically Reviewed by Verified Clinical Panel Band */}
          <MedicallyReviewedBand
            id="medically-reviewed-by"
            theme="light"
            fluid
            specialityName="Neurology & Brain Health"
            reviewer={reviewerDoctor}
          />
        </main>
      </div>

      {/* ─── PRE-FOOTER CTA CARD BANNER (UNIVERSAL DESIGN TOKEN) ─────── */}
      <BlogCtaBanner
        noPaddingTop
        eyebrow={null}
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
    </div>
  );
}
