"use client";

import React, { Suspense, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import BlogHeroV3 from "@/components/blog/BlogHeroV3";
import BlogCategoryExplore from "@/components/blog/BlogCategoryExplore";
import BlogMedicalExperts from "@/components/blog/BlogMedicalExperts";
import BlogBentoGrid from "@/components/blog/BlogBentoGrid";
import BlogCtaBanner from "@/features/clinical-library/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import FloatingTOC, { TOCItem } from "@/components/ui/FloatingTOC";
import { ARTICLES_DIRECTORY_DATA } from "@/data/articlesDirectoryData";

const ARTICLES_TOC_ITEMS: TOCItem[] = [
  { id: "articles-hero", label: "Featured Guides" },
  { id: "explore-categories", label: "Health Articles" },
  { id: "doctors", label: "Medical Experts" },
  { id: "why-us", label: "Why Choose Us" },
  { id: "consultation", label: "Book Consultation" },
];

function ArticlesLibraryInner() {
  const [isScrolled, setIsScrolled] = useState(false);
  const { pageMotionStyle } = useLibraryHeroBlendShrink();

  useEffect(() => {
    const updateScroll = () => {
      setIsScrolled((window.scrollY || 0) > 260);
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
    };
  }, []);

  return (
    <motion.main
      style={{
        minHeight: "100vh",
        overflowX: "clip",
        ...pageMotionStyle,
      }}
    >
      {/* ── SECTION 1: HERO & FEATURED CAROUSEL ── */}
      <BlogHeroV3 />

      {/* ── SECTIONS 2–5: EXPLORE CATEGORIES, MEDICAL EXPERTS, BENTO TRUST GRID & CTA BANNER (WHITE CANVAS) ── */}
      <div data-nav-theme="light">
        <BlogCategoryExplore articles={ARTICLES_DIRECTORY_DATA} />
        <BlogMedicalExperts />
        <BlogBentoGrid />
        <BlogCtaBanner bg="white" />
      </div>

      {/* ── FLOATING TOC - SCROLL PROGRESS & ACTIVE SECTION TRACKER ── */}
      <AnimatePresence>
        {isScrolled && (
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: 0,
              height: 0,
              overflow: "visible",
              zIndex: 1000,
              pointerEvents: "none",
            }}
          >
            <FloatingTOC items={ARTICLES_TOC_ITEMS} fixed />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── UNIFIED CLINICAL SIDE ACTIONS (WEB & CONIC MWEB DOCK) ── */}
      <ClinicalFloatingSideActions
        consultHref="/doctors"
        consultLabel={"Book\nConsultation"}
        conditionTitle="Health Guides"
        pulseQuery="I have questions about a recent symptom or want to know more about Narayana Health clinical guides."
        isScrolled={isScrolled}
      />
    </motion.main>
  );
}

export default function ArticlesLibraryPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "var(--color-library-hero-base)" }} />}>
      <ArticlesLibraryInner />
    </Suspense>
  );
}
