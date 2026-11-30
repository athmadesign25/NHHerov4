"use client";

import React, { Suspense, useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import BlogHeroV3 from "@/components/blog/BlogHeroV3";
import BlogCategoryExplore from "@/components/blog/BlogCategoryExplore";
import BlogMedicalExperts from "@/components/blog/BlogMedicalExperts";
import BlogBentoGrid from "@/components/blog/BlogBentoGrid";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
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
  const bentoTransitionRef = useRef<HTMLDivElement>(null);

  // Smoothly transition page canvas: Dark Hero -> Pure White (Categories & Experts) -> Dark (#060c18) for Bento
  const bentoDarkProgress = useMotionValue(0);
  const { progress: heroBlendProgress, pageMotionStyle } = useLibraryHeroBlendShrink();
  const combinedCanvasProgress = useTransform(
    [heroBlendProgress, bentoDarkProgress],
    ([topWhite, bottomDark]: number[]) => Math.max(0, Math.min(topWhite, 1 - bottomDark))
  );
  const dynamicPageBg = useTransform(
    combinedCanvasProgress,
    [0, 0.22, 0.65, 1],
    ["#060c18", "#0b1426", "#eef3f9", "#ffffff"]
  );

  useEffect(() => {
    const updateScroll = () => {
      const sy = window.scrollY || 0;
      setIsScrolled(sy > 260);

      const transitionEl = bentoTransitionRef.current;
      if (transitionEl) {
        const rect = transitionEl.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const startY = vh * 0.72;
        const endY = vh * 0.28;
        const raw = (startY - rect.top) / (startY - endY);
        bentoDarkProgress.set(Math.max(0, Math.min(1, raw)));
      } else {
        bentoDarkProgress.set(0);
      }
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [bentoDarkProgress]);

  return (
    <motion.main
      style={{
        minHeight: "100vh",
        overflowX: "clip",
        ...pageMotionStyle,
        backgroundColor: dynamicPageBg,
      }}
    >
      {/* ── SECTION 1: HERO & FEATURED CAROUSEL ── */}
      <BlogHeroV3 />

      {/* ── SECTIONS 2 & 3: EXPLORE CATEGORIES (SINGLE DISCOVERY DOCK) & MEDICAL EXPERTS ── */}
      <div data-nav-theme="light">
        <BlogCategoryExplore articles={ARTICLES_DIRECTORY_DATA} />
        <BlogMedicalExperts scrollYProgress={bentoDarkProgress} />
      </div>

      {/* Sentinel between Medical Experts (light) and Bento Trust Grid (dark) */}
      <div ref={bentoTransitionRef} style={{ height: 1, width: "100%", pointerEvents: "none" }} aria-hidden="true" />

      {/* ── SECTIONS 4 & 5: DARK CANVAS STAGE WHEN BENTO ENTERS VIEWPORT ── */}
      <div data-nav-theme="dark">
        <BlogBentoGrid scrollYProgress={bentoDarkProgress} />
        <BlogCtaBanner bg="transparent" />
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
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#060c18" }} />}>
      <ArticlesLibraryInner />
    </Suspense>
  );
}
