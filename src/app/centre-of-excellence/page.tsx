"use client";

import React, { useState, useMemo, useEffect, useRef, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  Star,
  RotateCcw,
  ArrowRight,
} from "lucide-react";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import { HEALTH_LIBRARY_SIBLING_PAGES } from "@/components/ui/StickyBreadcrumbBar";
import ListingHeroSection from "@/components/ui/ListingHeroSection";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import FullFoldLibraryBackdrop from "@/components/ui/FullFoldLibraryBackdrop";
import { ALL_SPECIALITIES, type SpecialityMeta } from "@/data/specialities";
import themeStyles from "../specialities/toolbar/DoctorSearchTheme.module.css";
import styles from "../specialities/page.module.css";
import heroStyles from "./CentreOfExcellenceHero.module.css";

// Helper to determine destination URL (Cancer Care -> ?design=2)
function getCoEHref(slug: string): string {
  if (slug === "oncology") {
    return "/centre-of-excellence/oncology?design=2";
  }
  return `/centre-of-excellence/${slug}`;
}

// Flagship Centres of Excellence
const COE_LIST = ALL_SPECIALITIES.filter((s) => s.isCoE);

function CentreOfExcellenceContent() {
  const searchParams = useSearchParams();
  const { pageMotionStyle, isFullFoldStage } = useLibraryHeroBlendShrink();

  const [search, setSearch] = useState(() => searchParams?.get("search") || searchParams?.get("q") || "");
  const [sortBy, setSortBy] = useState("relevance");

  // Sync query params whenever searchParams changes
  useEffect(() => {
    const query = searchParams?.get("search") || searchParams?.get("q") || "";
    if (query) setSearch(query);
  }, [searchParams]);

  // Filtered & Sorted Centres of Excellence
  const filtered = useMemo(() => {
    let list = COE_LIST;

    // Search Query
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter((s) => {
        const matchName = s.name.toLowerCase().includes(q);
        const matchShort = s.shortName.toLowerCase().includes(q);
        const matchCat = s.category.toLowerCase().includes(q);
        const matchTag = s.tagline.toLowerCase().includes(q);
        const matchCond = s.keyConditions?.some((c) => c.toLowerCase().includes(q));
        return matchName || matchShort || matchCat || matchTag || matchCond;
      });
    }

    // Sorting
    if (sortBy === "doctors") {
      return [...list].sort((a, b) => (b.doctorCount || 0) - (a.doctorCount || 0));
    }
    if (sortBy === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === "procedures") {
      return [...list].sort((a, b) => {
        const valA = parseFloat(a.stat.value.replace(/[^0-9.]/g, "")) || 0;
        const valB = parseFloat(b.stat.value.replace(/[^0-9.]/g, "")) || 0;
        return valB - valA;
      });
    }

    return list;
  }, [search, sortBy]);

  const handleResetSearch = () => {
    setSearch("");
    setSortBy("relevance");
    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
  };

  return (
    <motion.div
      className={`${styles.page} ${styles.doctorPage} ${themeStyles.theme}`}
      data-design="d20"
      data-nav-theme="light"
      data-coe-page="true"
      style={{ position: "relative", ...pageMotionStyle }}
    >
      <FullFoldLibraryBackdrop
        src="/clinical-excellence.png"
        alt="Senior clinicians and specialists reviewing advanced medical scans at Narayana Health Centre of Excellence"
        heroId="centres-of-excellence"
        rightFocal
      />
      {/* ── 1. CONFIGURABLE LISTING HERO SECTION (MATCHING SPECIALTY LISTING) ── */}
      <ListingHeroSection
        id="centres-of-excellence"
        hideBackdropMedia={isFullFoldStage}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Centres of Excellence" },
        ]}
        title="Centres of Excellence"
        subtext="Narayana Health's flagship institutes of specialized medicine — where India's leading clinical experts, breakthrough robotic & surgical technology, and compassionate care converge across cardiac sciences, oncology, neurosciences, organ transplants, and joint replacement."
        stats={[
          {
            value: "10+",
            label: "Flagship centres of excellence,\ndelivering high-volume complex care.",
          },
          {
            value: "150K+",
            label: "Advanced procedures performed,\nwith clinical precision and safety.",
          },
          {
            value: "1,200+",
            label: "Senior pioneer surgeons,\nleading multi-disciplinary care.",
          },
          {
            value: "98.4%",
            label: "Clinical success rate,\nacross complex tertiary interventions.",
          },
        ]}
        backgroundImage="/clinical-excellence.png"
        imageAlt="Senior clinicians and specialists reviewing advanced medical scans at Narayana Health Centre of Excellence"
      />

      <DetailStickyBreadcrumb
        currentTitle="Centres of Excellence"
        parentLabel="Specialities"
        parentHref="/specialities"
        showCurrentTitleSwitcher
        siblingPages={HEALTH_LIBRARY_SIBLING_PAGES}
        motionKey="coe-sticky-breadcrumb"
      />

      {/* ── 2. FULL-WIDTH CENTRES OF EXCELLENCE GRID ── */}
      <section className={heroStyles.coeContainer} aria-label="Centres of Excellence directory" style={{ position: "relative", zIndex: 2 }}>
        <AnimatePresence mode="popLayout">
          <motion.div className={heroStyles.coeGrid} layout>
            {filtered.map((spec, i) => (
              <motion.div
                key={spec.slug}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: 0.8 + Math.min(i * 0.04, 0.25), duration: 0.35 }}
              >
                <CoECardItem spec={spec} />
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Empty State */}
        {filtered.length === 0 && (
          <div className={styles.emptyState}>
            <Search size={40} style={{ margin: "0 auto 16px", opacity: 0.3 }} />
            <div className={styles.emptyTitle}>No Centres of Excellence found</div>
            <div className={styles.emptyDesc}>
              Try adjusting your search query or reset your search
            </div>
            <button
              type="button"
              onClick={handleResetSearch}
              className={styles.emptyResetBtn}
              id="empty-reset-filters-btn"
            >
              <RotateCcw size={14} /> Reset Search
            </button>
          </div>
        )}
      </section>
    </motion.div>
  );
}

export default function CentreOfExcellencePage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "80vh", paddingTop: "140px", textAlign: "center", color: "#64748B" }}>
          Loading Centres of Excellence...
        </div>
      }
    >
      <CentreOfExcellenceContent />
    </Suspense>
  );
}

function CoECardItem({ spec }: { spec: SpecialityMeta }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  return (
    <Link
      id={`coe-card-${spec.slug}`}
      aria-label={spec.name}
      className={styles.specialityCard}
      href={getCoEHref(spec.slug)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <img
        alt={spec.name}
        loading="lazy"
        src={spec.image}
        className={styles.cardImage}
      />
      {spec.video && (
        <video
          ref={videoRef}
          src={spec.video}
          className={`${styles.cardVideo} ${isHovered ? styles.cardVideoActive : ""}`}
          muted
          loop
          playsInline
        />
      )}
      <div className={styles.cardOverlay} />

      <div className={styles.cardTopBadges}>
        <span className={styles.cardCoEBadge}>
          <Star size={13} strokeWidth={2} aria-hidden="true" />
          <span>Centre of Excellence</span>
        </span>
      </div>

      <div className={styles.cardTextWrap}>
        {spec.stat && (
          <div className={styles.cardStats}>
            <div className={styles.metricValue}>{spec.stat.value}</div>
            <div className={styles.metricLabel}>{spec.stat.label}</div>
          </div>
        )}
        <div className={styles.specialityNameRow}>
          <span className={styles.specialityName}>{spec.name}</span>
          <ArrowRight className={styles.nameArrow} size={16} strokeWidth={2.5} />
        </div>
        <span className={styles.cardAction}>
          Explore Institute
          <span className={styles.actionUnderline} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
