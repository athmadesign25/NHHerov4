"use client";

import controls from "@/components/ui/ListingControls.module.css";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import FullFoldLibraryBackdrop from "@/components/ui/FullFoldLibraryBackdrop";
import CsrHero from "@/components/csr/CsrHero";
import CsrEditorialsGrid from "@/components/csr/CsrEditorialsGrid";
import CsrTransitionBridge from "@/components/csr/CsrTransitionBridge";
import CsrProgramsFlow from "@/components/csr/CsrProgramsFlow";
import BlogCtaBanner from "@/features/clinical-library/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import { HEALTH_LIBRARY_SIBLING_PAGES } from "@/components/ui/StickyBreadcrumbBar";
import { CSR_HERO_DATA, CSR_EDITORIALS_DATA, CSR_PROGRAMS_DATA } from "@/data/csrData";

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

export default function CsrPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const { pageMotionStyle } = useLibraryHeroBlendShrink();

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
      <FullFoldLibraryBackdrop
        src={CSR_HERO_DATA.image}
        alt="Community health nurse speaking with a resident at a rural clinic"
        heroId="csr-hero"
        rightFocal
      />
      {/* ── SECTION 1: HERO (BLENDED DARK AT REST -> MINIMISES & SETTLES OVER WHITE) ── */}
      <CsrHero data={CSR_HERO_DATA} />

      <DetailStickyBreadcrumb currentTitle="CSR Overview" parentLabel="About Narayana Health" parentHref="/about-us"
        showCurrentTitleSwitcher siblingPages={CSR_SIBLING_PAGES} untilId="csr-content-end" motionKey="csr-sticky-dock" />

      <div className={controls.sectionFlow} data-nav-theme="light">
        {/* ── SECTION 2: DOWNLOADABLE CSR EDITORIALS ── */}
        <CsrEditorialsGrid items={CSR_EDITORIALS_DATA} />

        {/* ── SECTION 3: SPACIOUS DYNAMIC HORIZON TRANSITION BRIDGE & FOUNDER QUOTE ── */}
        <CsrTransitionBridge />

        {/* ── SECTION 4: FLAGSHIP PROGRAMS (LIGHT STAGE FOLDER CARDS) ── */}
        <CsrProgramsFlow programs={CSR_PROGRAMS_DATA} />

        <div id="csr-content-end" aria-hidden="true" />

        {/* ── SECTION 5: PRE-FOOTER CTA CARD BANNER ── */}
        <BlogCtaBanner bg="transparent" />
      </div>

      {/* ── UNIFIED CLINICAL SIDE ACTIONS ── */}
      <ClinicalFloatingSideActions
        conditionTitle="Corporate Social Responsibility"
        pulseQuery="Tell me more about Narayana Health's CSR initiatives, free pediatric heart surgeries, and community health camps."
        isScrolled={isScrolled}
      />
    </motion.main>
  );
}
