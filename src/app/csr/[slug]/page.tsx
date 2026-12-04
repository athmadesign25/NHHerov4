"use client";

import { DetailParagraph, DetailSimpleFactsRow } from "@/components/ui/DetailReadingBlocks";
import DetailReadingHero from "@/components/ui/DetailReadingHero";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useHeroShrink } from "@/features/clinical-library/lib/useHeroShrink";
import { normalizeHeroMetricValue } from "@/lib/heroMetrics";
import {
  Stethoscope,
  GraduationCap,
  School,
  Radio,
  Smartphone,
  Heart,
  Building2,
  ShieldCheck,
  CheckCircle2,
  Award,
  PhoneCall,
  Calendar,
  Share2,
  Check,
  Activity,
  FileText,
  Users
} from "lucide-react";
import { getCsrProgramBySlug, CSR_PROGRAMS_DATA, CsrProgramItem } from "@/data/csrData";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ShareWidget from "@/components/ui/ShareWidget";
import ContactCareSidebarCard from "@/components/ui/ContactCareSidebarCard";
import GuideFeedbackWidget from "@/components/ui/GuideFeedbackWidget";
import ClinicalAtAGlanceCard from "@/components/ui/ClinicalAtAGlanceCard";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import { HEALTH_LIBRARY_SIBLING_PAGES } from "@/components/ui/StickyBreadcrumbBar";
import styles from "./CsrDetail.module.css";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function CsrDetailPage({ params }: PageProps) {
  const { slug } = React.use(params);
  const program: CsrProgramItem = getCsrProgramBySlug(slug);

  const [activeSection, setActiveSection] = useState<string>("overview");
  const [copyToast, setCopyToast] = useState(false);

  const { containerRef: heroShrinkRef, wrapperStyle: heroWrapperStyle, heroMotionStyle, pageMotionStyle } =
    useHeroShrink("detail");

  const statsList = [
    ...(program.statBadge
      ? [
          {
            value: normalizeHeroMetricValue(program.statBadge.number, "count", program.statBadge.number),
            label: program.statBadge.label,
          },
        ]
      : []),
    ...program.modalContent.metrics.slice(0, 3).map((m) => ({
      value: /%/.test(m.value)
        ? normalizeHeroMetricValue(m.value, "rate", m.value)
        : normalizeHeroMetricValue(m.value, "count", m.value),
      label: m.label,
    })),
  ];

  // Other flagship programs for exploration below
  const otherPrograms = CSR_PROGRAMS_DATA.filter((p) => p.id !== program.id);

  const tocItems = [
    { id: "overview", label: "Overview & Mission" },
    { id: "pillars", label: "Core Program Pillars" },
    { id: "impact", label: "Verified Social Impact" },
    { id: "methodology", label: "Clinical Referral Network" },
    { id: "initiatives", label: "Related Flagship Programs" },
  ];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      const sections = tocItems.map((item) => document.getElementById(item.id)).filter(Boolean);
      const scrollPosition = scrollPos + 220;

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
  }, []);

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
      setTimeout(() => setCopyToast(false), 2400);
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: program.title,
          text: program.description,
          url: window.location.href,
        });
      } catch {
        // User dismissed
      }
    } else {
      handleCopyLink();
    }
  };

  const renderIcon = (name: string) => {
    switch (name) {
      case "camps":
        return <Stethoscope size={20} />;
      case "education":
        return <GraduationCap size={20} />;
      case "school":
        return <School size={20} />;
      case "radio":
        return <Radio size={20} />;
      case "mobile":
        return <Smartphone size={20} />;
      case "heart":
        return <Heart size={20} />;
      case "partnership":
        return <Building2 size={20} />;
      case "scholarship":
        return <GraduationCap size={20} />;
      default:
        return <CheckCircle2 size={20} />;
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
          image={program.image}
          imageAlt={program.imageAlt}
          parent={{ label: "CSR Overview", href: "/csr" }}
          title={program.title}
          introduction={program.description}
          primaryAction={{ label: "Explore this initiative", href: "#overview" }}
          metrics={statsList}
        />
      </div>

      <DetailStickyBreadcrumb
        currentTitle={program.title}
        parentLabel="CSR Overview"
        parentHref="/csr"
        showLanguageChanger
        siblingPages={[
          {
            label: "CSR Overview",
            href: "/csr",
            description: "Narayana Health Foundation impact",
          },
          {
            label: "Community Radio Program",
            href: "/community-radioprogram",
            description: "Namma Naadi 90.4 FM broadcasts",
          },
          ...HEALTH_LIBRARY_SIBLING_PAGES,
        ]}
        motionKey={`csr-sticky-breadcrumb-${slug}`}
      />

      {/* ─── READING EXPERIENCE SHEET (PURE WHITE EDITORIAL CONTAINER) ─────── */}
      <div
        className={`${styles.readingExperienceWrapper} ${styles.readingExperienceWrapperV2}`}
        data-nav-theme="light"
      >
        <main className={styles.mainLayoutContainer}>
          <ClinicalAtAGlanceCard bookingHref="/book-an-appointment" theme="dynamic" />

          <div className={styles.twoColumnGrid}>
            {/* ─── LEFT STICKY SIDEBAR (TOC & CSR DESK ACTIONS) ─────────────── */}
            <aside className={styles.stickySidebar}>
              <div className={styles.tocSectionSelector}>
                <div className={styles.tocEyebrow}>
                  <Activity size={13} className={styles.tocEyebrowIcon} />
                  <span>On This Initiative</span>
                </div>
                <nav className={styles.tocNavRail} aria-label="Table of contents">
                  <ul className={styles.tocList}>
                    {tocItems.map((item) => {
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
                                const yOffset = -96;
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

              {/* Standardized Share Widget */}
              <ShareWidget shareTitle={program.title} title="Share this initiative" />

              <ContactCareSidebarCard theme="white" />

              <GuideFeedbackWidget guideType="CSR initiative" theme="white" />
            </aside>

            {/* ─── RIGHT CONTENT COLUMN ───────────────────────────────────── */}
            <div className={styles.contentColumn}>
              {/* SECTION 1: OVERVIEW & MISSION */}
              <section id="overview" className={styles.sectionBlock}>
                <h2 className={styles.sectionTitle}>Overview & Community Mission</h2>
                <DetailParagraph spaceAfter>{program.modalContent.lead}</DetailParagraph>
                {program.modalContent.paragraphs.map((p, idx) => (
                  <DetailParagraph key={idx} spaceAfter>{p}</DetailParagraph>
                ))}
                <DetailSimpleFactsRow items={program.modalContent.metrics.slice(0, 3)} />
              </section>

              {/* SECTION 2: CORE PROGRAM PILLARS */}
              <section id="pillars" className={styles.sectionBlock}>
                <h2 className={styles.sectionTitle}>Core Strategic Pillars</h2>
                <DetailParagraph spaceAfter>
                  Designed for scalable, long-term grassroots resilience, this initiative executes across three specialized clinical and social tracks:
                </DetailParagraph>
                <div className={styles.pillarsGrid}>
                  {program.points.map((pt, idx) => (
                    <div key={idx} className={styles.pillarCard}>
                      <div className={styles.pillarIconBox}>
                        {renderIcon(pt.iconName)}
                      </div>
                      <h3 className={styles.pillarTitle}>{pt.title}</h3>
                      <DetailParagraph>{pt.body}</DetailParagraph>
                    </div>
                  ))}
                </div>
              </section>

              {/* SECTION 3: VERIFIED SOCIAL IMPACT */}
              <section id="impact" className={styles.sectionBlock}>
                <h2 className={styles.sectionTitle}>Measurable Social Impact & Audited SROI</h2>
                <DetailParagraph spaceAfter>
                  Every rupee deployed through the Narayana Hrudayalaya Foundation is tracked under rigorous social return on investment (SROI) frameworks, ensuring verifiable patient outcomes and statutory transparency.
                </DetailParagraph>

                <div className={styles.metricsGrid}>
                  {program.modalContent.metrics.map((m, idx) => (
                    <div key={idx} className={styles.metricCard}>
                      <span className={styles.metricNumber}>{m.value}</span>
                      <span className={styles.metricText}>{m.label}</span>
                    </div>
                  ))}
                </div>

                <div className={styles.governanceBox}>
                  <h4 className={styles.governanceTitle}>
                    Schedule VII Companies Act & Independent Clinical Governance
                  </h4>
                  <DetailParagraph>
                    Program expenditures are independently audited and certified under Schedule VII of the Companies Act, 2013. Clinical protocols follow standardized quaternary hospital guidelines vetted by senior Narayana Health medical boards.
                  </DetailParagraph>
                </div>
              </section>

              {/* SECTION 4: CLINICAL REFERRAL NETWORK */}
              <section id="methodology" className={styles.sectionBlock}>
                <h2 className={styles.sectionTitle}>Integrated Clinical Referral & Continuity of Care</h2>
                <DetailParagraph spaceAfter>
                  Unlike isolated screening camps, our community interventions are fully integrated into Narayana Health's national hospital network. Beneficiaries diagnosed with cardiac defects, oncology lesions, or complex surgical conditions receive streamlined admission, sponsored travel assistance, and complete hospital coverage at zero cost to their families.
                </DetailParagraph>
                <DetailParagraph spaceAfter>
                  Continuous digital health records and post-discharge follow-up ensure that patients transition from critical intervention back into long-term vitality and productive livelihood.
                </DetailParagraph>
              </section>

              {/* Mobile Share & Care Companion */}
              <div className={styles.mobilePreFaqCompanion}>
                <ShareWidget shareTitle={program.title} title="Share this initiative" />
                <div className={styles.mobilePreFaqDivider} aria-hidden="true" />
                <ContactCareSidebarCard theme="white" />
              </div>

              {/* SECTION 5: RELATED FLAGSHIP CSR PROGRAMS */}
              <section id="initiatives" className={styles.sectionBlock}>
                <h2 className={styles.sectionTitle}>Explore Other Flagship CSR Initiatives</h2>
                <DetailParagraph spaceAfter>
                  Discover our interconnected programs delivering healthcare equity, education, and community dialogue across India:
                </DetailParagraph>

                <div className={styles.relatedGrid}>
                  {otherPrograms.map((other) => (
                    <article key={other.id} className={styles.relatedCard}>
                      <div className={styles.relatedImgWrapper}>
                        <Image
                          src={other.image}
                          alt={other.imageAlt}
                          fill
                          sizes="(max-width: 768px) 100vw, 360px"
                          className={styles.relatedImg}
                        />
                      </div>
                      <div className={styles.relatedBody}>
                        <span className={styles.relatedEyebrow}>{other.eyebrow}</span>
                        <h3 className={styles.relatedCardTitle}>{other.title}</h3>
                        <p className={styles.relatedCardDesc}>{other.description}</p>
                        <Link
                          href={other.id === "neighborhood-broadcasting" ? "/community-radioprogram" : `/csr/${other.id}`}
                          className={styles.relatedCardCta}
                        >
                          <span>Explore Initiative</span>
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>

      {/* ─── MANDATORY UNIVERSAL PRE-FOOTER BANNER ─────────────────────────── */}
      <BlogCtaBanner bg="white" />

      {/* ─── UNIFIED CLINICAL SIDE ACTIONS ─────────────────────────────────── */}
      <ClinicalFloatingSideActions
        conditionTitle={program.title}
        pulseQuery={`Tell me more about Narayana Health's ${program.title} initiative and free charitable care.`}
      />

      {/* ─── LINK COPIED TOAST NOTIFICATION ───────────────────────────────── */}
      {copyToast && (
        <div className={styles.toastNotification}>
          <span>Link copied to clipboard!</span>
        </div>
      )}
    </motion.div>
  );
}
