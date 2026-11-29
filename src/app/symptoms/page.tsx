"use client";

import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useTransition,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import {
  Search,
  X,
  ArrowUpRight,
  AlertTriangle,
  Activity,
} from "lucide-react";
import ListingHeroSection from "@/components/ui/ListingHeroSection";
import LibraryDiscoveryDock from "@/components/ui/LibraryDiscoveryDock";
import { CardTitleText, buildCardHoverReading } from "@/components/ui/CardTitleText";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import {
  DEFAULT_ORGAN_FILTER_OPTIONS,
} from "@/components/ui/OrganSystemChipsCarousel";
import { SYMPTOMS_DATA, SymptomItem } from "@/data/symptomsData";
import styles from "./SymptomsLibrary.module.css";

// 14 Key Organ & Clinical Filters
const ORGAN_FILTER_OPTIONS = DEFAULT_ORGAN_FILTER_OPTIONS;

const PATIENT_GROUP_CHIPS = [
  { id: "adult", label: "Adult" },
  { id: "pediatric", label: "Pediatric" },
] as const;

export default function SymptomsLibraryPage() {
  const [items, setItems] = useState<SymptomItem[]>(SYMPTOMS_DATA);
  const [selectedOrgan, setSelectedOrgan] = useState<string | null>(null);
  const [selectedSubFilter, setSelectedSubFilter] = useState<string>("all");
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isApiLoading, setIsApiLoading] = useState<boolean>(false);
  const [isPageOpening, setIsPageOpening] = useState<boolean>(true);
  const [, startTransition] = useTransition();

  // Blended dark landing above the fold -> hero shrinks over white & filters crossfade cleanly on scroll
  const { pageMotionStyle } = useLibraryHeroBlendShrink();

  // Prevent background scroll when mobile filter sheet is open
  useEffect(() => {
    if (isFilterSheetOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isFilterSheetOpen]);

  // Initial page entrance animation sequence orchestration
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPageOpening(false);
    }, 650);
    return () => clearTimeout(timer);
  }, []);

  // Read URL search or organ parameter if navigated from Pulse search
  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const initialSearch = urlParams.get("search") || urlParams.get("q") || urlParams.get("query");
      const initialOrgan = urlParams.get("organ");
      if (initialSearch) setSearchQuery(initialSearch);
      if (initialOrgan) setSelectedOrgan(initialOrgan);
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

  const isPediatricItem = useCallback((item: SymptomItem) => {
    const text = `${item.title} ${item.shortTitle} ${item.summary} ${item.overview} ${item.speciality} ${item.specialitySlug} ${item.slug}`.toLowerCase();
    return (
      item.organ === "paediatric" ||
      item.specialitySlug === "paediatric" ||
      text.includes("pediatric") ||
      text.includes("paediatric") ||
      text.includes("child") ||
      text.includes("infant") ||
      text.includes("neonatal") ||
      text.includes("congenital")
    );
  }, []);

  const matchesSubFilter = useCallback(
    (item: SymptomItem, subFilter: string) => {
      if (subFilter === "pediatric") return isPediatricItem(item);
      if (subFilter === "adult") return !isPediatricItem(item);
      return true;
    },
    [isPediatricItem]
  );

  const displayedItems = useMemo(() => {
    return items.filter((item) => {
      if (!matchesSubFilter(item, selectedSubFilter)) return false;
      if (selectedLetter) {
        const firstChar = (item.letter || item.title.charAt(0)).toUpperCase();
        if (firstChar !== selectedLetter) return false;
      }
      return true;
    });
  }, [items, selectedSubFilter, matchesSubFilter, selectedLetter]);

  const availableLetters = useMemo(() => {
    const letters = new Set<string>();
    items.forEach((item) => {
      if (!matchesSubFilter(item, selectedSubFilter)) return;
      const char = (item.letter || item.title.charAt(0)).toUpperCase();
      if (/^[A-Z]$/.test(char)) {
        letters.add(char);
      }
    });
    return letters;
  }, [items, selectedSubFilter, matchesSubFilter]);

  const dynamicResultsHeading = useMemo(() => {
    let baseSubject = "Symptoms & Clinical Guides";
    if (selectedSubFilter === "adult") baseSubject = "Adult Symptoms";
    if (selectedSubFilter === "pediatric") baseSubject = "Pediatric Symptoms";

    if (currentOrganLabel) {
      baseSubject = `${currentOrganLabel} ${baseSubject}`;
    }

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
    setItems(SYMPTOMS_DATA);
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
      {/* ─── 1. CONFIGURABLE LISTING HERO SECTION (MATCHING SPECIALTY & TREATMENTS) ─── */}
      <ListingHeroSection
        id="symptoms"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Symptoms Guide" },
        ]}
        title="Symptoms Guide"
        subtext="Explore evidence-based clinical guides, warning sign triage, and multidisciplinary treatment paths for over 200+ documented symptoms evaluated by senior Narayana Health specialists."
        stats={[
          {
            value: "200+",
            label: "Documented symptoms,\nwith evidence-based triage protocols.",
          },
          {
            value: "30+",
            label: "Clinical specialities,\nwith fellowship-trained specialists.",
          },
          {
            value: "24×7",
            label: "Emergency triage,\nand urgent clinical care access.",
          },
          {
            value: "100%",
            label: "Doctor reviewed,\nby senior multidisciplinary teams.",
          },
        ]}
        backgroundImage="/doctor_patient.png"
        imageAlt="Doctor assessing patient symptoms"
      />

      {/* ─── 2. IN-FLOW DISCOVERY + FIXED STICKY DOCK (MINI-CIRCLE ORGAN PILLS ON SCROLL) ─── */}
      <LibraryDiscoveryDock
        id="symptoms-directory"
        currentTitle="Symptoms Guide"
        parentLabel="Health Library"
        searchPlaceholder="Search symptom, sensation or warning sign..."
        searchAriaLabel="Search symptom or warning sign"
        searchQuery={searchQuery}
        onSearchChange={(val) => startTransition(() => setSearchQuery(val))}
        gradId="nhSearchPillGradSymptoms"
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
                  <h3 className={styles.emptyTitle}>No matching symptoms found</h3>
                  <p className={styles.emptyDesc}>
                    We couldn&apos;t find any symptoms matching your query or organ filter. Try searching for broader terms like &ldquo;pain&rdquo;, &ldquo;fever&rdquo;, or &ldquo;breath&rdquo;.
                  </p>
                  <button className={styles.resetFiltersBtn} onClick={handleResetFilters}>
                    Reset Filters
                  </button>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {displayedItems.map((item, idx) => {
                    const detailUrl = `/symptoms/${item.slug}`;
                    const doctorsUrl = `/doctors?speciality=${encodeURIComponent(item.specialitySlug)}`;

                    return (
                      <motion.article
                        key={item.id}
                        className={styles.procedureCard}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.24, delay: Math.min(idx * 0.02, 0.15) }}
                      >
                        <div className={styles.cardImageWrap}>
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            sizes="(max-width: 640px) 84px, (max-width: 1024px) 50vw, 33vw"
                            className={styles.cardBgImage}
                          />
                          <div className={styles.cardGradient} />
                        </div>

                        <div className={styles.cardContent}>
                          <div className={styles.cardTextGroup}>
                            <div className={styles.cardEyebrow}>
                              {item.speciality}
                            </div>

                            <Link href={detailUrl} className={styles.cardTitleLink}>
                              <h2 className={styles.cardTitle}>
                                <CardTitleText title={item.title} />
                              </h2>
                            </Link>

                            <div className={styles.cardSubReveal}>
                              <div className={styles.cardSubInner}>
                                <p className={styles.cardSub}>
                                  {buildCardHoverReading([
                                    item.overview,
                                    item.summary,
                                    item.commonCauses?.length ? `Common causes: ${item.commonCauses.slice(0, 3).join(", ")}` : null,
                                    item.diagnosticTests?.length ? `Diagnostic evaluation: ${item.diagnosticTests.slice(0, 3).join(", ")}` : null,
                                  ])}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className={styles.cardBottomSlot}>
                            <div className={styles.cardRestingMeta}>
                              <span className={styles.metaBadge}>
                                <AlertTriangle size={13} className={styles.metaIcon} />
                                <span>{item.severity}</span>
                              </span>
                              <span className={styles.metaDivider} aria-hidden="true" />
                              <span className={styles.metaBadge}>
                                <Activity size={13} className={styles.metaIcon} />
                                <span>{item.urgencyLevel}</span>
                              </span>
                            </div>

                            <div className={styles.cardActions}>
                              <Link href={doctorsUrl} className={styles.cardDoctorBtn}>
                                Find doctors
                              </Link>

                              <Link href={detailUrl} className={styles.cardDetailBtn}>
                                <span>Read more</span>
                                <ArrowUpRight size={11.5} className={styles.pillBtnArrow} />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </motion.article>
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

      {/* Mobile Filters Drawer */}
      <AnimatePresence>
        {isFilterSheetOpen && (
          <div className={styles.filterSheetOverlay} onClick={() => setIsFilterSheetOpen(false)}>
            <motion.div
              className={styles.filterSheetContent}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.filterSheetHeader}>
                <div className={styles.filterSheetHandle} />
                <div className={styles.filterSheetTitleRow}>
                  <h3 className={styles.filterSheetTitle}>Filter by Organ System</h3>
                  <button
                    className={styles.filterSheetCloseBtn}
                    onClick={() => setIsFilterSheetOpen(false)}
                    aria-label="Close filters"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className={styles.filterSheetBody}>
                <div className={styles.filterSheetGrid}>
                  {ORGAN_FILTER_OPTIONS.map((opt) => {
                    const isActive = selectedOrgan === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`${styles.filterSheetItem} ${isActive ? styles.filterSheetItemActive : ""}`}
                        onClick={() => {
                          handleToggleOrgan(opt.value);
                          setIsFilterSheetOpen(false);
                        }}
                      >
                        <div className={styles.filterSheetImgWrap}>
                          <Image
                            src={opt.image}
                            alt={opt.label}
                            fill
                            sizes="40px"
                            className={styles.filterSheetImg}
                          />
                        </div>
                        <span className={styles.filterSheetLabel}>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className={styles.filterSheetFooter}>
                <button
                  type="button"
                  className={styles.filterSheetResetBtn}
                  onClick={() => {
                    setSelectedOrgan(null);
                    setIsFilterSheetOpen(false);
                  }}
                >
                  Reset
                </button>
                <button
                  type="button"
                  className={styles.filterSheetApplyBtn}
                  onClick={() => setIsFilterSheetOpen(false)}
                >
                  Apply Filter
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
