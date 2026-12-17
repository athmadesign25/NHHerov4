"use client";

import { healthCatalogueEntry } from "@/lib/healthCatalogueEntry";
import { specialityBookingEntry } from "@/features/search/specialityBookingEntry";

import { matchesTreatmentOrgan, matchesTreatmentQuery } from "@/lib/treatmentFilters";
import controls from "@/components/ui/ListingControls.module.css";
import LibraryFilterSheet from "@/components/ui/LibraryFilterSheet";
import { warmClinicalImage } from "@/lib/clinicalCardImage";
import LibraryPhotoCard from "@/components/ui/LibraryPhotoCard";
import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import { Search } from "lucide-react";
import ListingHeroSection from "@/components/ui/ListingHeroSection";
import LibraryDiscoveryDock from "@/components/ui/LibraryDiscoveryDock";
import { buildCardHoverReading } from "@/components/ui/CardTitleText";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { DEFAULT_ORGAN_FILTER_OPTIONS } from "@/components/ui/OrganSystemChipsCarousel";
import { TREATMENTS_PROCEDURES_DATA, TreatmentProcedureItem } from "@/data/treatmentsProceduresData";
import styles from "@/app/treatments/TreatmentsLibrary.module.css";

// Pure Organ-Only Circular Filters (Red, Blue & White 3D/Clean SVG Icons)
const ORGAN_FILTER_OPTIONS = DEFAULT_ORGAN_FILTER_OPTIONS;

const PATIENT_GROUP_CHIPS = [
  { id: "adult", label: "Adult" },
  { id: "pediatric", label: "Pediatric" },
] as const;

export default function TreatmentsV2Library() {
  const [items, setItems] = useState<TreatmentProcedureItem[]>(TREATMENTS_PROCEDURES_DATA);
  const [selectedOrgan, setSelectedOrgan] = useState<string | null>(null);
  const [selectedSubFilter, setSelectedSubFilter] = useState<string>("all");
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isApiLoading, setIsApiLoading] = useState<boolean>(false);
  const [isPageOpening, setIsPageOpening] = useState<boolean>(true);

  // Blended dark landing above the fold -> hero shrinks over white & filters crossfade cleanly on scroll
  const { pageMotionStyle } = useLibraryHeroBlendShrink();


  // Initial page entrance animation sequence orchestration
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPageOpening(false);
    }, 650);
    return () => clearTimeout(timer);
  }, []);

  // Read URL search or organ parameter if navigated from Pulse search / direct link
  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const initialSearch = urlParams.get("search") || urlParams.get("q") || urlParams.get("query");
      const initialOrgan = urlParams.get("organ");
      if (initialSearch) {
        setSearchQuery(initialSearch);
      }
      if (initialOrgan) {
        setSelectedOrgan(initialOrgan);
      }
    }
  }, []);

  // Dynamic API fetching whenever selectedOrgan or searchQuery changes
  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setIsApiLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchQuery.trim()) params.set("query", searchQuery.trim());
        if (selectedOrgan) params.set("organ", selectedOrgan);
        params.set("limit", "48");

        const res = await fetch(`/api/treatments?${params.toString()}`, {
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
          console.error("[Treatments API] error:", err);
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

  const isPediatricItem = useCallback((item: TreatmentProcedureItem) => {
    const text = `${item.title} ${item.shortTitle} ${item.summary} ${item.overview} ${item.speciality} ${item.specialitySlug} ${item.slug}`.toLowerCase();
    return (
      text.includes("pediatric") ||
      text.includes("paediatric") ||
      text.includes("child") ||
      text.includes("infant") ||
      text.includes("neonatal") ||
      text.includes("congenital") ||
      item.specialitySlug === "paediatric"
    );
  }, []);

  const matchesSubFilter = useCallback(
    (item: TreatmentProcedureItem, subFilter: string) => {
      if (subFilter === "pediatric") return isPediatricItem(item);
      if (subFilter === "adult") return !isPediatricItem(item);
      return true;
    },
    [isPediatricItem]
  );

  const matchesDisplayFilters = (item: TreatmentProcedureItem) =>
    matchesSubFilter(item, selectedSubFilter) && (!selectedLetter || (item.letter || item.shortTitle[0] || item.title[0]).toUpperCase() === selectedLetter);

  const displayedItems = items.filter(matchesDisplayFilters);
  const sheetCandidates = isFilterSheetOpen ? TREATMENTS_PROCEDURES_DATA.filter(item =>
    matchesDisplayFilters(item) && matchesTreatmentQuery(item, searchQuery.trim().toLowerCase())
  ) : [];

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    items.forEach((item) => {
      if (!matchesSubFilter(item, selectedSubFilter)) return;
      const char = (item.letter || item.shortTitle[0] || item.title[0]).toUpperCase();
      if (char >= "A" && char <= "Z") {
        set.add(char);
      }
    });
    return set;
  }, [items, selectedSubFilter, matchesSubFilter]);

  // Dynamic Book-Appointment-Style Heading reflecting active filters
  const dynamicResultsHeading = useMemo(() => {
    const parts: string[] = [];
    if (selectedSubFilter === "pediatric") parts.push("Pediatric");
    else if (selectedSubFilter === "adult") parts.push("Adult");

    if (currentOrganLabel) {
      parts.push(currentOrganLabel);
    }

    const baseSubject = parts.length > 0 ? `${parts.join(" ")} Treatments & Procedures` : "All Treatments & Procedures";

    if (searchQuery.trim() && selectedLetter) {
      return `${baseSubject} Matching “${searchQuery.trim()}” (Starting with ‘${selectedLetter}’)`;
    }
    if (searchQuery.trim()) {
      return `${baseSubject} Matching “${searchQuery.trim()}”`;
    }
    if (selectedLetter) {
      return `${baseSubject} Starting with ‘${selectedLetter}’`;
    }
    return baseSubject;
  }, [selectedSubFilter, currentOrganLabel, searchQuery, selectedLetter]);

  const handleResetFilters = () => {
    setSelectedOrgan(null);
    setSearchQuery("");
    setSelectedSubFilter("all");
    setSelectedLetter(null);
    setItems(TREATMENTS_PROCEDURES_DATA);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("organ");
      url.searchParams.delete("search");
      url.searchParams.delete("q");
      url.searchParams.delete("query");
      window.history.replaceState(null, "", url.toString());
    }
  };

  return (
    <motion.div
      className={styles.pageContainer}
      style={pageMotionStyle}
    >
      {/* ─── 1. CONFIGURABLE LISTING HERO SECTION (MATCHING SPECIALTY & COE LISTING) ─── */}
      <ListingHeroSection
        id="treatments"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Treatments & Procedures" },
        ]}
        title="Treatments & Procedures"
        subtext="Explore comprehensive clinical guides, recovery paths, and transparent pricing for over 400+ advanced surgical procedures and evidence-based treatments across Narayana Health."
        parameters={[
          { value: "400+", label: "Advanced Procedures" },
          { value: "30+", label: "Medical Specialities" },
          { value: "98.6%", label: "Clinical Safety" },
          { value: "100K+", label: "Complex Surgeries" },
        ]}
        rightFocal
        backgroundImage="/images/listings/heroes/procedures-hero-16x9.webp"
        mobileBackgroundImage="/images/listings/phone/procedures-phone-9x16.webp"
        imageAlt="The surgical team prepares an operating theatre before a case."
        fullFoldBelowId="procedures-directory"
      />

      {/* ─── F5 IN-FLOW DISCOVERY + FIXED STICKY DOCK (MINI-CIRCLE ORGAN PILLS ON SCROLL) ─── */}
      <LibraryDiscoveryDock
        followsHero
        id="procedures-directory"
        currentTitle="Treatments & Procedures"
        parentLabel="Health Library"
        searchPlaceholder="Search treatments, procedures, organ or condition..."
        searchAriaLabel="Search treatments, procedures, or condition"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        gradId="nhSearchPillGradTreatments"
        organOptions={ORGAN_FILTER_OPTIONS}
        selectedOrgan={selectedOrgan}
        onToggleOrgan={handleToggleOrgan}
        onClearOrgan={() => setSelectedOrgan(null)}
        onOpenMobileFilters={() => setIsFilterSheetOpen(true)}
        subFilterChips={PATIENT_GROUP_CHIPS}
        selectedSubFilter={selectedSubFilter}
        onSelectSubFilter={(id) => {
          setSelectedSubFilter(id);
          setSelectedLetter(null);
        }}
        availableLetters={availableLetters}
        selectedLetter={selectedLetter}
        onSelectLetter={setSelectedLetter}
        headingText={dynamicResultsHeading}
        resultCount={displayedItems.length}
        isApiLoading={isApiLoading}
        onResetAll={handleResetFilters}
      >
        <AnimatePresence mode="wait">
          {isPageOpening ? (
            <motion.div
              key="entrance-skeletons"
              className={styles.cardsGrid}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 0.45, delay: 0.4 }}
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
                  <h3 className={styles.emptyTitle}>
                    No matching treatments or procedures found
                  </h3>
                  <p className={styles.emptyDesc}>
                    We couldn&apos;t find any results matching your search, care group, or active filter. Try clearing your filters or exploring another organ system.
                  </p>
                  <button className={controls.secondary} onClick={handleResetFilters}>
                    Reset Filters
                  </button>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {displayedItems.map((item, idx) => {
                    const detailUrl = `/procedures/${item.slug}`;
                    const doctorsUrl = specialityBookingEntry(item.specialitySlug);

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
                          image={item.cardImage ?? warmClinicalImage(item.image, "card")}
                          description={buildCardHoverReading([
                            item.overview,
                            item.summary,
                            item.duration ? `Typical procedure duration: ${item.duration}` : null,
                            item.hospitalStay ? `Hospital stay: ${item.hospitalStay}` : null,
                            item.recoveryTime ? `Expected recovery: ${item.recoveryTime}` : null,
                            item.successRate ? `Clinical success rate: ${item.successRate}` : null,
                          ])}
                          metadata={<>
                            <span>{item.hospitalStay ? `Stay: ${item.hospitalStay}` : "Minimal Stay"}</span>
                            <span>{item.recoveryTime ? `Recovery: ${item.recoveryTime}` : "Fast Recovery"}</span>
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
        title="Looking for a Surgical Second Opinion or Cost Estimate?"
        subtitle="Our senior surgical boards review complex diagnoses, imaging reports, and recommend minimally invasive surgical alternatives with transparent, all-inclusive pricing."
        primaryBtn={{
          href: "/book-an-appointment",
          text: "Find a Specialist",
        }}
        secondaryBtn={{
          href: healthCatalogueEntry("package"),
          text: "Explore Health Packages",
        }}
        phoneText="Surgical Helpline: 1800 309 0309"
        phoneHref="tel:18003090309"
      />
      <ClinicalFloatingSideActions
        conditionTitle={currentOrganLabel ? `${currentOrganLabel} Treatments` : "Treatments & Procedures"}
      />

      {isFilterSheetOpen && (
        <LibraryFilterSheet
          title="Filter by organ system" allLabel="All organ systems"
          options={ORGAN_FILTER_OPTIONS.map(option => ({
            ...option,
            count: sheetCandidates.filter(item => matchesTreatmentOrgan(item, option.value)).length,
          }))}
          allCount={sheetCandidates.length} selected={selectedOrgan} onSelect={setSelectedOrgan}
          onDismiss={() => setIsFilterSheetOpen(false)}
        />
      )}
    </motion.div >
  );
}
