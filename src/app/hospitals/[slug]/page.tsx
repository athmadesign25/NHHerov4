"use client";

import healthFacilities from "@/data/health-checkups/active-facilities.json";
import { healthCatalogueEntry } from "@/lib/healthCatalogueEntry";
import { doctorCardBookingHref } from "@/features/search/doctorCardProfile";
import React, { useState, useEffect } from "react";
import { NearbySpecialistsCarousel } from "@/components/ui/NearbyClinicalCarousels";
import DetailReadingHero from "@/components/ui/DetailReadingHero";
import Link from "next/link";
import { defaultDoctorListingUrl } from "@/features/design-preview/doctorJourney";
import { design20Directory } from "@/features/search/design20Directory";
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
import { getHospitalDetailData, HospitalDetailData } from "@/data/hospitalsDirectoryData";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import SpecialityFAQ from "@/components/ui/SpecialityFAQ";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import ShareWidget from "@/components/ui/ShareWidget";
import MedicallyReviewedBand from "@/features/clinical-library/components/ui/MedicallyReviewedBand";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import ClinicalAtAGlanceCard from "@/components/ui/ClinicalAtAGlanceCard";
import {
  DetailParagraph,
  DetailBulletList,
  DetailSimpleFactsRow,
} from "@/components/ui/DetailReadingBlocks";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import { HEALTH_LIBRARY_SIBLING_PAGES } from "@/features/clinical-library/components/ui/StickyBreadcrumbBar";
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
    {
      value: normalizeHeroMetricValue(detail.metrics.beds, "count", "250+"),
      label: "Total Beds",
    },
    {
      value: normalizeHeroMetricValue(detail.metrics.icu, "count", "60+"),
      label: "ICU Beds",
    },
    { value: "24×7", label: "Emergency Care" },
    { value: "100%", label: "JCI & NABH" },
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
        <DetailReadingHero
          style={heroMotionStyle}
          image={detail.heroImage}
          rightFocal={false}
          parent={{ label: "Hospitals & Clinics", href: "/hospitals-clinics" }}
          title={detail.heroTitle}
          currentLabel={detail.name}
          introduction={detail.address}
          primaryAction={{ label: "Book Hospital OPD", href: `/doctors?location=${encodeURIComponent(detail.city)}` }}
          metrics={statsList}
        />
      </div>

      <DetailStickyBreadcrumb
        currentTitle={detail.name}
        parentLabel="Hospitals & Centres"
        parentHref="/hospitals-clinics"
        siblingPages={[
          {
            label: "Hospitals & Care Centres",
            href: "/hospitals-clinics",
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
          {/* Full-width Clinical Pathway Banner positioned above the Two-Column Index (Web only) */}
          <ClinicalAtAGlanceCard
            bookingHref="/book-an-appointment"
            theme="white"
          />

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
                <span className={styles.shareWidgetTitle}>Share this hospital</span>
                <div className={styles.shareIconsRow}>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className={styles.shareBtn}
                    aria-label="Copy page link"
                    title="Copy Link"
                  >
                    {copyToast ? <Check size={14} aria-hidden /> : <LinkIcon size={14} />}
                  </button>
                </div>
                {copyToast && <span className={styles.copyToastNotice} role="status">Link copied to clipboard</span>}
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
                <DetailParagraph spaceAfter>{detail.leadParagraph}</DetailParagraph>
                <DetailSimpleFactsRow
                  items={[
                    { label: "Location", value: `${detail.city}, ${detail.state}` },
                    { label: "Total Capacity", value: detail.beds },
                    { label: "Emergency Contact", value: detail.emergencyPhone },
                  ]}
                />
              </section>

              {/* SECTION: Centers of Excellence */}
              <section id="specialities" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Centers of Excellence &amp; Key Specialities</h2>
                <DetailParagraph spaceAfter>
                  {detail.name} houses advanced medical institutes offering multidisciplinary inpatient and surgical care:
                </DetailParagraph>
                <DetailBulletList
                  marginTop="sm"
                  items={detail.keySpecialities.map((spec) => (
                    <>
                      <strong>{spec}</strong> &mdash; Comprehensive clinical departments and specialist suites
                    </>
                  ))}
                />
              </section>

              {/* SECTION: Infrastructure & Amenities */}
              <section id="facilities" className={styles.contentSection}>
                <h2 className={styles.sectionHeading}>Infrastructure &amp; Patient Amenities</h2>
                <DetailParagraph spaceAfter>
                  Designed for seamless patient recovery, modern diagnostic precision, and caregiver comfort:
                </DetailParagraph>
                <div className={styles.cardsStack}>
                  {detail.amenities.map((amenity, idx) => (
                    <div key={idx} className={styles.causeCard}>
                      <div className={styles.causeCardHeader}>
                        <h3 className={styles.causeTitle}>{amenity}</h3>
                        <span className={styles.causeTag}>24×7 Available</span>
                      </div>
                      <DetailParagraph>
                        Comprehensive institutional support facility adhering to rigorous safety and hygiene benchmarks.
                      </DetailParagraph>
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
                  <DetailParagraph spaceAfter>
                    {detail.address}
                  </DetailParagraph>
                  <DetailParagraph>
                    Central Desk: <strong>{detail.phone}</strong> &bull; Emergency Dispatch: <strong>{detail.emergencyPhone}</strong>
                  </DetailParagraph>
                </div>
              </section>

              {/* SECTION: Senior Doctors */}
              <NearbySpecialistsCarousel
                id="specialists"
                title="Senior Doctors at this Center"
                subtitle={`Book consultations with senior consultants practicing at ${detail.name}:`}
                doctors={detail.doctors}
                directoryHref={`/doctors?location=${encodeURIComponent(detail.city)}`}
                actionLabel="Consult Doctor"
              />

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
        consultHref={`/doctors?location=${encodeURIComponent(detail.city)}`}
        consultLabel={"Book\nOPD Now"}
        conditionTitle={detail.name}
        pulseQuery={`I want to know about facilities, specialists, and appointments at ${detail.name}, ${detail.city}.`}
        isScrolled={isScrolled}
      />
    </motion.div>
  );
}
