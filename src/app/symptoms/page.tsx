"use client";

import controls from "@/components/ui/ListingControls.module.css";
import LibraryFilterSheet from "@/components/ui/LibraryFilterSheet";
import HeroParameters from "@/components/ui/HeroParameters";
import { warmClinicalImage } from "@/lib/clinicalCardImage";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import LibraryPhotoCard from "@/components/ui/LibraryPhotoCard";
import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import FullFoldLibraryBackdrop from "@/components/ui/FullFoldLibraryBackdrop";
import { Search } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { buildCardHoverReading } from "@/components/ui/CardTitleText";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import LibraryDiscoveryDock from "@/components/ui/LibraryDiscoveryDock";
import { DEFAULT_ORGAN_FILTER_OPTIONS } from "@/components/ui/OrganSystemChipsCarousel";
import { SYMPTOMS_DATA, SymptomItem } from "@/data/symptomsData";
import styles from "./SymptomsLibrary.module.css";

// 14 Key Organ & Clinical Filters
const ORGAN_FILTER_OPTIONS = DEFAULT_ORGAN_FILTER_OPTIONS;

const HERO_ANALYTICS_PARAMETERS = [
  { value: 200, suffix: "+", label: "Documented Symptoms" },
  { value: 30, suffix: "+", label: "Clinical Specialities" },
  { value: "24×7", label: "Emergency Triage" },
  { value: "100%", label: "Doctor Reviewed" },
];

export default function SymptomsLibraryPage() {
  const [items, setItems] = useState<SymptomItem[]>(SYMPTOMS_DATA);
  const [selectedOrgan, setSelectedOrgan] = useState<string | null>(null);
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isApiLoading, setIsApiLoading] = useState<boolean>(false);
  const [isPageOpening, setIsPageOpening] = useState<boolean>(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPageOpening(false);
    }, 750);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const initialSearch = urlParams.get("search") || urlParams.get("q") || urlParams.get("query");
      const initialOrgan = urlParams.get("organ");
      if (initialSearch) setSearchQuery(initialSearch);
      if (initialOrgan) setSelectedOrgan(initialOrgan);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsApiLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchQuery.trim()) params.set("query", searchQuery.trim());
        if (selectedOrgan) params.set("organ", selectedOrgan);
        params.set("limit", "48");

        const res = await fetch(`/api/symptoms?${params.toString()}`, {
          signal: controller.signal,
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.items)) {
            setItems(data.items);
          }
        }
      } catch (err: unknown) {
        if ((err as Error)?.name !== "AbortError") {
          console.error("[Symptoms API] error:", err);
        }
      } finally {
        setIsApiLoading(false);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [selectedOrgan, searchQuery]);

  const currentOrganLabel = useMemo(() => {
    if (!selectedOrgan) return null;
    const match = ORGAN_FILTER_OPTIONS.find((s) => s.value === selectedOrgan);
    return match ? (match.shortLabel || match.label) : selectedOrgan;
  }, [selectedOrgan]);

  const handleToggleOrgan = (val: string) => {
    setSelectedOrgan((prev) => (prev === val ? null : val));
  };

  const displayedItems = useMemo(() => {
    if (!selectedLetter) return items;
    return items.filter((item) => {
      const char = (item.letter || item.shortTitle[0] || item.title[0]).toUpperCase();
      return char === selectedLetter;
    });
  }, [items, selectedLetter]);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    items.forEach((item) => {
      const char = (item.letter || item.shortTitle[0] || item.title[0]).toUpperCase();
      if (char >= "A" && char <= "Z") set.add(char);
    });
    return set;
  }, [items]);

  const dynamicHeadingText = useMemo(() => {
    const base = currentOrganLabel ? `${currentOrganLabel} Symptoms & Triage Guides` : "All Clinical Symptoms";
    if (searchQuery.trim() && selectedLetter) {
      return `${base} Matching “${searchQuery.trim()}” (Starting with ‘${selectedLetter}’)`;
    }
    if (searchQuery.trim()) return `${base} Matching “${searchQuery.trim()}”`;
    if (selectedLetter) return `${base} Starting with ‘${selectedLetter}’`;
    return base;
  }, [currentOrganLabel, searchQuery, selectedLetter]);

  const handleResetFilters = () => {
    setSelectedOrgan(null);
    setSearchQuery("");
    setSelectedLetter(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("organ");
      url.searchParams.delete("search");
      url.searchParams.delete("q");
      url.searchParams.delete("query");
      window.history.replaceState(null, "", url.toString());
    }
  };

  // Blended dark landing above the fold -> hero shrinks over white & filters crossfade cleanly on scroll
  const { pageMotionStyle, heroMotionStyle, isFullFoldStage } = useLibraryHeroBlendShrink();

  return (
    <motion.div
      className={styles.pageContainer}
      style={pageMotionStyle}
    >
      <FullFoldLibraryBackdrop
        src="/images/clinical-library/nh-palette/warm/symptoms.webp"
        alt="A patient describing her symptoms at a consultation"
        heroId="symptoms-hero"
        belowHeroId="symptoms-directory"
        rightFocal
      />
      {/* ─── TWO-COLUMN HERO SECTION (BLENDED DARK AT REST -> INSETS OVER WHITE) ─── */}
      <div style={{ position: "relative", overflowX: "clip" }}>
        <motion.section
          id="symptoms-hero"
          className={styles.hero}
          data-nav-theme="dark"
          style={heroMotionStyle}
        >
          <ClinicalHeroBackdrop src="/images/clinical-library/nh-palette/warm/symptoms.webp" alt="A patient describing her symptoms at a consultation" showMedia={!isFullFoldStage} />

        <div className={styles.heroInner}>
          {/* Left Column: Breadcrumb, Title, Subtitle & Pulse Search */}
          <div className={styles.heroLeftCol}>
            <motion.div
              className={styles.breadcrumbsContainer}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
            >
              <Breadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Symptoms Guide" },
                ]}
                theme="dark"
              />
            </motion.div>

            <motion.h1
              className={styles.heroTitle}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            >
              <TextSweepEffect 
                words={["Symptoms & Clinical Triage"]} 
                sweepMs={2400} 
                delayMs={80} 
                finalColor="var(--dyn-heading, #FFFFFF)" 
              />
            </motion.h1>

            <motion.p
              className={styles.heroSubtitle}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              Identify warning signs, understand potential medical causes, and find the right specialist for early diagnosis and treatment across 24×7 Narayana Health care networks.
            </motion.p>

            <HeroParameters items={HERO_ANALYTICS_PARAMETERS} />

          </div>
        </div>
        </motion.section>
      </div>

      {/* ─── F5 DISCOVERY, SMOOTH REVEAL & BLURRED STICKY BREADCRUMB DOCK ─── */}
      <LibraryDiscoveryDock
        followsHero
        id="symptoms-directory"
        currentTitle="Symptoms Directory"
        parentLabel="Health Library"
        searchPlaceholder="Search symptom, sensation or warning sign..."
        searchAriaLabel="Search symptom or warning sign"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        gradId="nhSearchPillGradSymptoms"
        organOptions={ORGAN_FILTER_OPTIONS}
        selectedOrgan={selectedOrgan}
        onToggleOrgan={handleToggleOrgan}
        onClearOrgan={() => setSelectedOrgan(null)}
        onOpenMobileFilters={() => setIsFilterSheetOpen(true)}
        availableLetters={availableLetters}
        selectedLetter={selectedLetter}
        onSelectLetter={setSelectedLetter}
        headingText={dynamicHeadingText}
        resultCount={displayedItems.length}
        isApiLoading={isApiLoading}
        onResetAll={handleResetFilters}
      >
        {/* ─── 3-COLUMN CARDS GRID ──────────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {isPageOpening ? (
            <motion.div
              key="entrance-skeletons"
              className={styles.cardsGrid}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 0.45, delay: 0.6 }}
            >
              {[...Array(6)].map((_, i) => (
                <div key={i} className={styles.skeletonCard}>
                  <div className={styles.skeletonImageWrap}>
                    <div className={styles.skeletonShimmer} />
                  </div>
                  <div className={styles.skeletonContent}>
                    <div>
                      <div className={styles.skeletonEyebrow} />
                      <div className={styles.skeletonTitle} />
                      <div className={styles.skeletonLine} />
                      <div className={styles.skeletonLineShort} />
                      <div className={styles.skeletonBadges}>
                        <div className={styles.skeletonBadge} />
                        <div className={styles.skeletonBadge} />
                      </div>
                    </div>
                    <div className={styles.skeletonFooter}>
                      <div className={styles.skeletonPrice} />
                      <div className={styles.skeletonCta} />
                    </div>
                  </div>
                  <div className={styles.skeletonShimmer} />
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.main
              key="loaded-cards"
              className={styles.cardsGrid}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: isApiLoading ? 0.78 : 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              {displayedItems.length === 0 ? (
                <div className={styles.emptyState} style={{ gridColumn: "1 / -1" }}>
                  <div className={styles.emptyIconWrapper}>
                    <Search size={26} />
                  </div>
                  <h3 className={styles.emptyTitle}>No matching symptoms found</h3>
                  <p className={styles.emptyDesc}>
                    We couldn&apos;t find any symptoms matching your query or organ filter. Try searching for broader terms like &ldquo;pain&rdquo;, &ldquo;fever&rdquo;, or &ldquo;breath&rdquo;.
                  </p>
                  <button className={controls.secondary} onClick={handleResetFilters}>
                    Reset Filters
                  </button>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {displayedItems.map((item, idx) => {
                    const detailUrl = `/symptoms/${item.slug}`;
                    const doctorsUrl = `/doctors?speciality=${encodeURIComponent(item.specialitySlug)}`;

                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.24, delay: Math.min(idx * 0.02, 0.15) }}
                      >
                        <LibraryPhotoCard
                          heading="h2"
                          title={item.title}
                          category={item.speciality}
                          image={warmClinicalImage(item.image, "card")}
                          description={buildCardHoverReading([
                            item.overview,
                            item.summary,
                            item.commonCauses?.length ? `Common causes: ${item.commonCauses.slice(0, 3).join(", ")}` : null,
                            item.diagnosticTests?.length ? `Diagnostic evaluation: ${item.diagnosticTests.slice(0, 3).join(", ")}` : null,
                          ])}
                          metadata={<>
                            <span>{item.severity}</span>
                            <span>{item.urgencyLevel}</span>
                          </>}
                          secondary={[{ href: doctorsUrl, label: "Find doctors" }]}
                          primary={{ href: detailUrl, label: "Read more" }}
                        />
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
            )}
          </motion.main>
        )}
      </AnimatePresence>
      </LibraryDiscoveryDock>

      {/* ─── PRE-FOOTER CTA CARD BANNER (UNIVERSAL DESIGN TOKEN) ─────── */}
      <BlogCtaBanner
        bg="transparent"
        eyebrow="24×7 EMERGENCY & TRIAGE NETWORK"
        title="Experiencing Severe or Sudden Symptoms?"
        subtitle="Don't ignore critical warning signs. Our emergency care units and rapid triage helpline are available 24×7 with state-of-the-art ambulances, cath labs, and trauma specialists."
        primaryBtn={{
          href: "/book-an-appointment",
          text: "Find a Specialist",
        }}
        secondaryBtn={{
          href: "/treatments",
          text: "Explore Treatments",
        }}
        phoneText="Emergency Helpline: 1800 309 0309"
        phoneHref="tel:18003090309"
      />
      <ClinicalFloatingSideActions />

      {isFilterSheetOpen && (
        <LibraryFilterSheet
          title="Filter by organ system" allLabel="All organ systems"
          options={ORGAN_FILTER_OPTIONS} selected={selectedOrgan} onSelect={setSelectedOrgan}
          onDismiss={() => setIsFilterSheetOpen(false)}
        />
      )}
    </motion.div>
  );
}
