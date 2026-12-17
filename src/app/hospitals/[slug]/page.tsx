"use client";

import healthFacilities from "@/data/health-checkups/active-facilities.json";
import { healthCatalogueEntry } from "@/lib/healthCatalogueEntry";
import { doctorCardBookingHref } from "@/features/search/doctorCardProfile";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { defaultDoctorListingUrl } from "@/features/design-preview/doctorJourney";
import { design20Directory } from "@/features/search/design20Directory";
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
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { getHospitalDetailData, HospitalDetailData } from "@/data/hospitalsDirectoryData";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import SpecialityFAQ from "@/components/ui/SpecialityFAQ";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import ShareWidget from "@/components/ui/ShareWidget";
import MedicallyReviewedBand from "@/components/ui/MedicallyReviewedBand";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import { HEALTH_LIBRARY_SIBLING_PAGES } from "@/components/ui/StickyBreadcrumbBar";
import styles from "./HospitalDetail.module.css";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function HospitalDetailPage({ params }: PageProps) {
  const { slug } = React.use(params);
  const detail: HospitalDetailData = getHospitalDetailData(slug);
  const healthUnit = healthFacilities.find(unit => unit.name.trim().toLowerCase() === detail.name.trim().toLowerCase());
  const hospitalBookingParams = new URLSearchParams({ location: detail.city });
  const knownHospitalFacets = new Set(design20Directory.flatMap(doctor => [doctor.hospital, ...(doctor.hospitals ?? [])]));
  if (knownHospitalFacets.has(detail.name)) hospitalBookingParams.set("hospitals", detail.name);
  const hospitalBookingHref = defaultDoctorListingUrl(hospitalBookingParams);

  const [activeSection, setActiveSection] = useState<string>("overview");
  const [copyToast, setCopyToast] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const { containerRef: heroShrinkRef, wrapperStyle: heroWrapperStyle, heroMotionStyle, pageMotionStyle } =
    useHeroShrink("detail");

  const statsList = [
    { value: detail.metrics.beds, label: "Total Bed Capacity" },
    { value: detail.metrics.icu, label: "ICU / Critical Care" },
    { value: detail.metrics.emergency, label: "Emergency Triage" },
    { value: detail.metrics.accreditation, label: "Accreditation" },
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
          title: detail.name,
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
                    items={[
                      { label: "Home", href: "/" },
                      { label: "Hospitals & Clinics", href: "/hospitals" },
                      { label: detail.name },
                    ]}
                    theme="dark"
                  />
                </motion.div>

                <h1 className={styles.heroTitle}>
                  <TextSweepEffect words={[detail.heroTitle]} sweepMs={1200} delayMs={80} finalColor="#FFFFFF" />
                </h1>

                <motion.p
                  className={styles.heroDesc}
                  initial={{ opacity: 0, y: -16, filter: "blur(12px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.6, duration: 0.5, ease: "easeOut" }}
                >
                  {detail.address}
                </motion.p>

                <motion.div
                  className={styles.heroActionsRow}
                  initial={{ opacity: 0, y: 16, filter: "blur(12px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.75, duration: 0.5, ease: "easeOut" }}
                >
                  <Link
                    href={hospitalBookingHref}
                    className={styles.heroButton}
                  >
                    Book Hospital OPD
                  </Link>

                  <a
                    href={`tel:${detail.emergencyPhone ? detail.emergencyPhone.replace(/\s+/g, "") : "18003090309"}`}
                    className={styles.heroPhoneText}
                  >
                    <PhoneCall size={14} className={styles.phoneIcon} />
                    <span className={styles.phoneDesktopSpan}>24×7 Emergency: <strong>{detail.emergencyPhone}</strong></span>
                    <span className={styles.phoneMobileSpan}>Call Emergency 24×7</span>
                  </a>
                </motion.div>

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
        currentTitle={detail.name}
        parentLabel="Hospitals & Centres"
        parentHref="/hospitals"
        siblingPages={[
          {
            label: "Hospitals & Care Centres",
            href: "/hospitals",
            description: "All Narayana Health units",
          },
          ...HEALTH_LIBRARY_SIBLING_PAGES,
        ]}
        motionKey={`hospital-sticky-breadcrumb-${detail.slug}`}
      />

      {/* ─── MAIN CONTENT BODY ────────────────────────────────────────────── */}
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
                  <span>On This Center</span>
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
                aria-label="Share this hospital"
                title="Share"
              >
                <Share2 size={16} />
              </button>

              {/* Share widget */}
              <div className={styles.shareWidgetBorderless}>
                <span className={styles.shareTitle}>Share this hospital</span>
                <div className={styles.shareRow}>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className={styles.shareBtn}
                    aria-label="Copy page link"
                    title="Copy Link"
                  >
                    {copyToast ? <Check size={14} className={styles.copySuccessIcon} /> : <LinkIcon size={14} />}
                  </button>
                </div>
                {copyToast && <span className={styles.copyToastText}>Link copied to clipboard</span>}
              </div>

              {/* 24×7 Care Helpline Contact Companion (Below Share on Index Side) */}
              <ContactCareSidebarCard
                title={`${detail.city} Care Helpline`}
                subtitle="Direct contact with unit patient coordinators for OPD slots, admissions & emergency transfers."
              />

              {/* Compact On-Demand Feedback Widget */}
              <GuideFeedbackWidget guideType="hospital guide" theme="white" />
            </aside>

            {/* Reading Content Focus Canvas */}
            <div className={styles.contentFocusCanvas}>
              {/* SECTION: Overview */}
              <section id="overview" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Hospital Overview</h2>
                <p className={styles.leadParagraph}>{detail.leadParagraph}</p>
                <div className={styles.quickFactsGrid}>
                  <div className={styles.factCard}>
                    <span className={styles.factCardLabel}>Location</span>
                    <span className={styles.factCardVal}>{detail.city}, {detail.state}</span>
                  </div>
                  <div className={styles.factCard}>
                    <span className={styles.factCardLabel}>Total Capacity</span>
                    <span className={styles.factCardVal}>{detail.beds}</span>
                  </div>
                  <div className={styles.factCard}>
                    <span className={styles.factCardLabel}>Emergency Contact</span>
                    <span className={styles.factCardVal}>{detail.emergencyPhone}</span>
                  </div>
                </div>
              </section>

              {/* SECTION: Centers of Excellence */}
              <section id="specialities" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Centers of Excellence &amp; Key Specialities</h2>
                <p className={styles.sectionLeadText}>
                  {detail.name} houses advanced medical institutes offering multidisciplinary inpatient and surgical care:
                </p>
                <ul className={styles.checklistContainer}>
                  {detail.keySpecialities.map((spec, idx) => (
                    <li key={idx} className={styles.checklistItem}>
                      <span className={styles.checkText}><strong>{spec}</strong> &mdash; Comprehensive clinical departments and specialist suites</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* SECTION: Infrastructure & Amenities */}
              <section id="facilities" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Infrastructure &amp; Patient Amenities</h2>
                <p className={styles.sectionLeadText}>
                  Designed for seamless patient recovery, modern diagnostic precision, and caregiver comfort:
                </p>
                <div className={styles.cardsStack}>
                  {detail.amenities.map((amenity, idx) => (
                    <div key={idx} className={styles.causeCard}>
                      <div className={styles.causeCardHeader}>
                        <h3 className={styles.causeTitle}>{amenity}</h3>
                        <span className={styles.causeTag}>24×7 Available</span>
                      </div>
                      <p className={styles.causeDesc}>
                        Comprehensive institutional support facility adhering to rigorous safety and hygiene benchmarks.
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* SECTION: Senior Doctors */}
              <section id="specialists" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Senior Doctors at this Center</h2>
                <p className={styles.sectionLeadText}>
                  Book consultations with senior consultants practicing at {detail.name}:
                </p>
                <div className={styles.doctorsGrid}>
                  {detail.doctors.map((doc, idx) => (
                    <div key={idx} className={styles.doctorCard}>
                      <div className={styles.docAvatarWrap}>
                        <Image
                          src={doc.image}
                          alt={doc.name}
                          fill
                          sizes="80px"
                          className={styles.docAvatar}
                        />
                      </div>
                      <div className={styles.docInfo}>
                        <h3 className={styles.docName}>{doc.name}</h3>
                        <p className={styles.docDesig}>{doc.designation}</p>
                        <p className={styles.docExp}>{doc.experience} &bull; {detail.city}</p>
                        <Link
                          href={doctorCardBookingHref(doc, detail.city)}
                          className={styles.docBookBtn}
                        >
                          <span>Consult Doctor</span>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* SECTION: Contact & Location */}
              <section id="contact-location" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Address &amp; Emergency Location</h2>
                <div className={styles.causeCard} style={{ borderColor: "#034EA2" }}>
                  <div className={styles.causeCardHeader}>
                    <h3 className={styles.causeTitle}>{detail.name}</h3>
                    <span className={styles.causeTag}>{detail.city}</span>
                  </div>
                  <p className={styles.leadParagraph} style={{ marginBottom: "14px" }}>
                    {detail.address}
                  </p>
                  <p className={styles.causeDesc}>
                    Central Desk: <strong>{detail.phone}</strong> &bull; Emergency Dispatch: <strong>{detail.emergencyPhone}</strong>
                  </p>
                </div>
              </section>

              {/* Mobile-Only Community Share & 24×7 Care Helpline Companion above FAQ Section */}
              <div className={styles.mobilePreFaqCompanion}>
                <ShareWidget shareTitle={detail.name} />
                <div className={styles.mobilePreFaqDivider} aria-hidden />
                <ContactCareSidebarCard
                  title={`${detail.city} Care Helpline`}
                  subtitle="Direct contact with unit patient coordinators for OPD slots, admissions & emergency transfers."
                />
              </div>

              {/* SECTION: FAQs */}
              <section id="faqs" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Frequently Asked Questions</h2>
                <SpecialityFAQ faqs={detail.faqs} theme="light" fluid />
              </section>
            </div>
          </div>

          {detail.doctors?.[0] && (
            <MedicallyReviewedBand
              id="medically-reviewed-by"
              theme="light"
              fluid
              specialityName={detail.doctors[0].speciality || detail.name}
              reviewer={{
                name: detail.doctors[0].name,
                designation: detail.doctors[0].designation,
                specialty: detail.doctors[0].speciality,
                image: detail.doctors[0].image,
                reviewDate: "November 2026",
              }}
            />
          )}
        </main>
      </div>

      {/* ─── PRE-FOOTER CTA CARD BANNER (UNIVERSAL DESIGN TOKEN) ─────── */}
      <BlogCtaBanner
        eyebrow="24×7 APEX EMERGENCY RESPONSE"
        title="Emergency Admission or Ambulance Dispatch?"
        subtitle={`Connect directly with ${detail.name} emergency trauma desk, stroke unit, and cath lab coordination team.`}
        primaryBtn={{
          href: hospitalBookingHref,
          text: "Book Doctor Appointment",
        }}
        secondaryBtn={{
          href: healthCatalogueEntry("package", { hospital: healthUnit?.id, location: detail.city }),
          text: "Explore Health Packages",
        }}
        phoneText={`Emergency Helpline: ${detail.emergencyPhone || "1800 309 0309"}`}
        phoneHref={`tel:${detail.emergencyPhone ? detail.emergencyPhone.replace(/\s+/g, "") : "18003090309"}`}
      />

      {/* Unified Clinical FAB (Book Consultation, Contact Support, Ask Pulse) */}
      <ClinicalFloatingSideActions
        consultHref={hospitalBookingHref}
        consultLabel={"Book\nOPD Now"}
        conditionTitle={detail.name}
        pulseQuery={`I want to know about facilities, specialists, and appointments at ${detail.name}, ${detail.city}.`}
        isScrolled={isScrolled}
      />
    </motion.div>
  );
}
