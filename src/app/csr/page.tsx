"use client";

import controls from "@/components/ui/ListingControls.module.css";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useHeroShrink } from "@/lib/useHeroShrink";
import CsrHero from "@/components/csr/CsrHero";
import CsrFeaturedCarousel from "@/components/csr/CsrFeaturedCarousel";
import CsrTransitionBridge from "@/components/csr/CsrTransitionBridge";
import CsrProgramsFlow from "@/components/csr/CsrProgramsFlow";
import BlogCtaBanner from "@/features/clinical-library/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import PatientEnquiryModal from "@/components/ui/PatientEnquiryModal";
import { HEALTH_LIBRARY_SIBLING_PAGES } from "@/components/ui/StickyBreadcrumbBar";
import {
  CSR_HERO_DATA,
  CSR_PROGRAMS_DATA,
  getFeaturedCsrActivities,
} from "@/data/csrData";

const CSR_SIBLING_PAGES = [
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
];

const FEATURED_CSR = getFeaturedCsrActivities();

export default function CsrPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCsrDeskOpen, setIsCsrDeskOpen] = useState(false);
  const { pageMotionStyle } = useHeroShrink("detail");

  useEffect(() => {
    const handleScroll = () => {
      const sy = window.scrollY || 0;
      setIsScrolled(sy > 300);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  return (
    <motion.main
      style={{
        minHeight: "100vh",
        position: "relative",
        overflowX: "clip",
        ...pageMotionStyle,
      }}
    >
      {/* ── SECTION 1: CSR HERO ── */}
      <CsrHero data={CSR_HERO_DATA} />

      <DetailStickyBreadcrumb
        currentTitle="CSR Overview"
        parentLabel="About Narayana Health"
        parentHref="/about-us"
        showCurrentTitleSwitcher
        siblingPages={CSR_SIBLING_PAGES}
        untilId="csr-content-end"
        motionKey="csr-sticky-dock"
      />

      <div className={controls.sectionFlow} data-nav-theme="light">
        {/* ── SECTION 2: FEATURED CSR CAROUSEL ── */}
        <CsrFeaturedCarousel items={FEATURED_CSR} />

        {/* ── SECTION 3: FOUNDER QUOTE BRIDGE ── */}
        <CsrTransitionBridge />

        {/* ── SECTION 4: TYPES OF CSR (4 STACKING CATEGORY CARDS) ── */}
        <CsrProgramsFlow programs={CSR_PROGRAMS_DATA} />

        <div id="csr-content-end" aria-hidden="true" />

        {/* ── SECTION 5: PRE-FOOTER CTA CARD BANNER ── */}
        <BlogCtaBanner
          bg="transparent"
          title="Partner with Narayana Health Foundation"
          subtitle="Connect with our CSR desk to co-fund community health camps, school programmes, or paediatric care."
          primaryBtn={{ onClick: () => setIsCsrDeskOpen(true), text: "Connect with CSR Desk" }}
          secondaryBtn={{ href: "#initiatives", text: "Explore Focus Areas" }}
        />
      </div>

      <PatientEnquiryModal
        isOpen={isCsrDeskOpen}
        onClose={() => setIsCsrDeskOpen(false)}
        contextTitle="Narayana Health Foundation — CSR Desk"
        variant="csr"
      />

      {/* ── UNIFIED CLINICAL SIDE ACTIONS ── */}
      <ClinicalFloatingSideActions
        conditionTitle="Corporate Social Responsibility"
        pulseQuery="Tell me more about Narayana Health's CSR initiatives, free pediatric heart surgeries, and community health camps."
        isScrolled={isScrolled}
      />
    </motion.main>
  );
}
