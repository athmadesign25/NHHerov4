"use client";

import HeroParameters from "@/components/ui/HeroParameters";
import { warmClinicalImage } from "@/lib/clinicalCardImage";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useLibraryHeroBlendShrink, LIBRARY_WHITE_PAGE_VARS } from "@/lib/useHeroShrink";
import FullFoldLibraryBackdrop from "@/components/ui/FullFoldLibraryBackdrop";
import {
  X,
  RotateCcw,
  Play,
  Pause,
  Clock,
  Radio,
  ExternalLink,
  Volume2,
  PhoneCall,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { CardTitleText, buildCardHoverReading } from "@/components/ui/CardTitleText";
import { useCarouselPeekHint } from "@/lib/useCarouselPeekHint";
import LibraryDiscoveryDock from "@/components/ui/LibraryDiscoveryDock";
import { HEALTH_LIBRARY_SIBLING_PAGES } from "@/components/ui/StickyBreadcrumbBar";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import {
  COMMUNITY_RADIO_HERO,
  RADIO_CATEGORIES,
  RADIO_EPISODES,
  RadioEpisode,
  RADIO_BROADCASTERS,
} from "@/data/communityRadioData";
import styles from "./CommunityRadio.module.css";

const RADIO_SIBLING_PAGES = [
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

export default function CommunityRadioPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"latest" | "listened" | "doctor">("latest");
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState<boolean>(false);
  const [activeEpisode, setActiveEpisode] = useState<RadioEpisode | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  // Carousel ref & scroll controls
  const carouselTrackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(true);
  const [activeFeaturedIdx, setActiveFeaturedIdx] = useState<number>(0);

  // Blended dark landing above the fold -> hero shrinks over white & podcasts crossfade cleanly on scroll
  const { pageMotionStyle, heroMotionStyle, isFullFoldStage } =
    useLibraryHeroBlendShrink();

  useEffect(() => {
    const updateScroll = () => {
      setIsScrolled((window.scrollY || 0) > 300);
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  // Featured episodes for carousel (at least 6–8 episodes for full-bleed corridor rotation)
  const featuredEpisodes = useMemo(() => {
    const featured = RADIO_EPISODES.filter(
      (ep) => ep.isFeatured || ep.listenCount.includes("42") || ep.listenCount.includes("38")
    );
    if (featured.length >= 6) return featured;
    const remaining = RADIO_EPISODES.filter((ep) => !featured.some((item) => item.id === ep.id));
    return [...featured, ...remaining].slice(0, 8);
  }, []);

  useCarouselPeekHint(carouselTrackRef, featuredEpisodes.length);

  // Filtered episodes for category explore
  const filteredEpisodes = useMemo(() => {
    let list = [...RADIO_EPISODES];

    if (selectedCategory !== "all") {
      const catConfig = RADIO_CATEGORIES.find((c) => c.id === selectedCategory);
      if (catConfig && catConfig.slugMatch.length > 0) {
        list = list.filter((ep) => {
          const epSlug = ep.categorySlug.toLowerCase();
          const epCat = ep.category.toLowerCase();
          return catConfig.slugMatch.some(
            (match) => epSlug.includes(match) || epCat.includes(match)
          );
        });
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((ep) => {
        return (
          ep.title.toLowerCase().includes(q) ||
          ep.doctor.toLowerCase().includes(q) ||
          ep.category.toLowerCase().includes(q) ||
          ep.summary.toLowerCase().includes(q)
        );
      });
    }

    if (selectedLetter) {
      list = list.filter((ep) => ep.title.toUpperCase().startsWith(selectedLetter));
    }

    if (sortBy === "listened") {
      list.sort((a, b) => parseFloat(b.listenCount) - parseFloat(a.listenCount));
    } else if (sortBy === "doctor") {
      list.sort((a, b) => a.doctor.localeCompare(b.doctor));
    }

    return list;
  }, [selectedCategory, searchQuery, selectedLetter, sortBy]);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    RADIO_EPISODES.forEach((ep) => {
      const char = ep.title[0]?.toUpperCase();
      if (char >= "A" && char <= "Z") {
        set.add(char);
      }
    });
    return set;
  }, []);

  const radioOrganOptions = useMemo(
    () =>
      RADIO_CATEGORIES.filter((c) => c.id !== "all").map((c) => ({
        label: c.name,
        shortLabel: c.name,
        value: c.id,
        image: c.icon,
      })),
    []
  );

  const dynamicPodcastHeading = useMemo(() => {
    const activeCatName =
      selectedCategory === "all"
        ? null
        : RADIO_CATEGORIES.find((c) => c.id === selectedCategory)?.name ?? null;
    const base = activeCatName
      ? `${activeCatName} Podcasts & Broadcasts`
      : "All Podcasts & Broadcasts";
    if (searchQuery.trim() && selectedLetter) {
      return `${base} Matching “${searchQuery.trim()}” (Starting with ‘${selectedLetter}’)`;
    }
    if (searchQuery.trim()) {
      return `${base} Matching “${searchQuery.trim()}”`;
    }
    if (selectedLetter) {
      return `${base} Starting with ‘${selectedLetter}’`;
    }
    return base;
  }, [selectedCategory, searchQuery, selectedLetter]);

  const hasAnyRadioFilter = Boolean(
    selectedCategory !== "all" || searchQuery.trim() || selectedLetter || sortBy !== "latest"
  );

  const handleResetRadioFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setSelectedLetter(null);
    setSortBy("latest");
  };

  // Carousel scroll functions
  const checkCarouselScroll = useCallback(() => {
    const el = carouselTrackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
    const firstCard = el.querySelector(`.${styles.carouselCardItem}`) as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 20 : 380;
    const idx = Math.round(el.scrollLeft / Math.max(step, 1));
    setActiveFeaturedIdx(Math.min(Math.max(idx, 0), Math.max(0, featuredEpisodes.length - 1)));
  }, [featuredEpisodes.length]);

  useEffect(() => {
    const el = carouselTrackRef.current;
    if (!el) return;
    checkCarouselScroll();
    window.addEventListener("resize", checkCarouselScroll);
    return () => window.removeEventListener("resize", checkCarouselScroll);
  }, [checkCarouselScroll]);

  const scrollFeaturedByDirection = useCallback((dir: "left" | "right") => {
    const el = carouselTrackRef.current;
    if (!el) return;
    const firstCard = el.querySelector(`.${styles.carouselCardItem}`) as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 20 : 380;
    el.scrollBy({ left: dir === "left" ? -step : step, behavior: "smooth" });
  }, []);

  const scrollFeaturedToDot = useCallback((dotIdx: number) => {
    const el = carouselTrackRef.current;
    if (!el) return;
    const firstCard = el.querySelector(`.${styles.carouselCardItem}`) as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 20 : 380;
    el.scrollTo({ left: dotIdx * step, behavior: "smooth" });
    setActiveFeaturedIdx(dotIdx);
  }, []);

  // Play an episode in floating player
  const handlePlayEpisode = (episode: RadioEpisode) => {
    setActiveEpisode(episode);
    setIsPlaying(true);
  };

  return (
    <motion.main
      className={styles.pageMain}
      style={pageMotionStyle}
    >
      <FullFoldLibraryBackdrop
        src={warmClinicalImage(COMMUNITY_RADIO_HERO.image, "hero")}
        alt="Community radio presenter at the microphone"
        heroId="radio-hero"
        belowHeroId="featured-podcasts"
        heroGapDesktop={12}
        heroGapMobile={10}
        rightFocal
      />
      {/* ──────────────────────────────────────────────────────────────────
          1. HERO SECTION & FEATURED PODCASTS CAROUSEL (Blog V3 Parity)
          ────────────────────────────────────────────────────────────────── */}
      <div>
        <div style={{ position: "relative", overflowX: "clip" }}>
          <motion.section
            id="radio-hero"
            className={styles.heroSection}
            data-nav-theme="dark"
            style={heroMotionStyle}
          >
            <ClinicalHeroBackdrop src={warmClinicalImage(COMMUNITY_RADIO_HERO.image, "hero")} alt="Community radio presenter at the microphone" showMedia={!isFullFoldStage} />

          <div className={styles.heroInner}>
            <motion.div
              className={styles.heroLeftCol}
              initial={{ opacity: 0, scale: 0.97, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className={styles.breadcrumbsWrapper}>
                <Breadcrumbs
                  items={COMMUNITY_RADIO_HERO.breadcrumbs}
                  theme="dark"
                />
              </div>

              <h1 className={styles.heroTitle}>
                <TextSweepEffect
                  words={[COMMUNITY_RADIO_HERO.title]}
                  sweepMs={2400}
                  delayMs={80}
                  finalColor="var(--dyn-heading, #FFFFFF)"
                />
              </h1>

              <p className={styles.heroSubtitle}>
                {COMMUNITY_RADIO_HERO.subtitle}
              </p>

              <div className={styles.actionRow}>
                <a
                  href="#featured-podcasts"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById("featured-podcasts")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={styles.exploreBtn}
                >
                  <span>Explore More</span>
                </a>
              </div>

              <HeroParameters items={COMMUNITY_RADIO_HERO.stats} />
            </motion.div>

          </div>
          </motion.section>
        </div>

        {/* ── SECTION 2: FEATURED & SUGGESTED PODCASTS CAROUSEL ── */}
        <div id="featured-podcasts" className={styles.featuredCarouselWrapper} data-nav-theme="light">
          <section className={styles.carouselSection}>
            <div className={styles.carouselContainer}>
              <div className={styles.carouselHeader}>
                <motion.h2
                  className={styles.carouselTitle}
                  style={{
                    color: "var(--dyn-heading)",
                    ["--featured-title-color" as string]: "var(--dyn-heading)",
                  }}
                >
                  <TextSweepEffect
                    words={["Featured & Suggested Podcasts"]}
                    sweepMs={1600}
                    finalColor="var(--featured-title-color, #0f172a)"
                  />
                </motion.h2>
                <motion.p
                  className={styles.carouselSubtitle}
                  style={{ color: "var(--dyn-subtitle)" }}
                >
                  Doctor-curated broadcasts, community pulse breakthroughs, and preventive audio insights
                </motion.p>
              </div>

              {/* Carousel Track with Outer Margin Gradient Fades & Floating Arrows (Featured Blogs Parity) */}
              <div className={styles.carouselTrackWrapper}>
                <div
                  className={`${styles.edgeFade} ${styles.edgeFadeLeft} ${canScrollLeft ? styles.edgeFadeVisible : ""}`}
                  aria-hidden="true"
                />

                <button
                  type="button"
                  className={`${styles.navBtn} ${styles.navBtnFloating} ${styles.navBtnLeft} ${!canScrollLeft ? styles.navBtnDisabled : ""}`}
                  onClick={() => scrollFeaturedByDirection("left")}
                  disabled={!canScrollLeft}
                  aria-label="Previous featured podcasts"
                >
                  <ChevronLeft size={22} strokeWidth={2} />
                </button>

                <div
                  ref={carouselTrackRef}
                  onScroll={checkCarouselScroll}
                  className={styles.carouselTrack}
                  data-fade-left={canScrollLeft ? "true" : "false"}
                  data-fade-right={canScrollRight ? "true" : "false"}
                >
                  {featuredEpisodes.map((ep) => (
                    <div key={ep.id} className={styles.carouselCardItem}>
                      <article
                        className={styles.universalCard}
                        onClick={() => handlePlayEpisode(ep)}
                      >
                        <Image
                          src={warmClinicalImage(ep.image, "card")}
                          alt={ep.title}
                          fill
                          sizes="(max-width: 640px) 82vw, (max-width: 1100px) 340px, 380px"
                          className={styles.cardBgImage}
                        />
                        <div className={styles.cardAtmosphericScrim} />
                        <span className={styles.cardMetaBadge}>
                          <Clock size={12} />
                          <span>{ep.duration}</span>
                        </span>

                        <div className={styles.cardContent}>
                          <span className={styles.cardCategoryEyebrow}>{ep.category}</span>
                          <h3 className={styles.cardTitle}>
                            <CardTitleText title={ep.title} />
                          </h3>
                          <div className={styles.cardSubReveal}>
                            <div className={styles.cardSubInner}>
                              <p className={styles.cardSub}>
                                {buildCardHoverReading([
                                  ep.summary,
                                  `Hosted by ${ep.doctor}, ${ep.doctorRole}`,
                                  `Broadcast in ${ep.language} · Duration: ${ep.duration} · Aired ${ep.airDate}`,
                                  `Over ${ep.listenCount} community listeners`,
                                ])}
                              </p>
                            </div>
                          </div>

                          {/* Dual-Slot Resting vs Hover Action Button */}
                          <div className={styles.cardBottomSlot}>
                            <div className={styles.cardRestingBottom}>
                              <div className={styles.authorGroup}>
                                <div className={styles.authorAvatar}>
                                  <Radio size={13} color="#ffffff" />
                                </div>
                                <span className={styles.authorNameText}>{ep.doctor}</span>
                              </div>
                            </div>

                            <div className={styles.cardActions}>
                              <button
                                type="button"
                                className={styles.hoverCtaButton}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePlayEpisode(ep);
                                }}
                              >
                                <Play size={13} style={{ fill: "currentColor" }} />
                                <span>Listen Now</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    </div>
                  ))}
                </div>

                <div
                  className={`${styles.edgeFade} ${styles.edgeFadeRight} ${canScrollRight ? styles.edgeFadeVisible : ""}`}
                  aria-hidden="true"
                />

                <button
                  type="button"
                  className={`${styles.navBtn} ${styles.navBtnFloating} ${styles.navBtnRight} ${!canScrollRight ? styles.navBtnDisabled : ""}`}
                  onClick={() => scrollFeaturedByDirection("right")}
                  disabled={!canScrollRight}
                  aria-label="Next featured podcasts"
                >
                  <ChevronRight size={22} strokeWidth={2} />
                </button>
              </div>

              {/* Expanding Pill Pagination Dots (Featured Blogs Parity) */}
              <div className={styles.carouselControlsRow}>
                <div className={styles.mobileDotsRow} role="tablist" aria-label="Featured podcasts pagination">
                  {Array.from({ length: Math.min(featuredEpisodes.length, 6) }).map((_, dotIdx) => {
                    const isActive = Math.min(activeFeaturedIdx, 5) === dotIdx;
                    return (
                      <button
                        key={dotIdx}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Podcast ${dotIdx + 1} of ${featuredEpisodes.length}`}
                        className={`${styles.mobileDot} ${isActive ? styles.mobileDotActive : ""}`}
                        onClick={() => scrollFeaturedToDot(dotIdx)}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ── SECTIONS 2, 3, 4 & 5: DYNAMIC CONTENT CANVAS (White -> Dark for CTA Card) ── */}
      <div>
        {/* ──────────────────────────────────────────────────────────────────
            2. EXPLORE PODCASTS BY CATEGORY & LIBRARY (Unified LibraryDiscoveryDock)
            ────────────────────────────────────────────────────────────────── */}
        <section
          className={styles.exploreSection}
          id="explore-podcasts"
          style={LIBRARY_WHITE_PAGE_VARS}
          data-nav-theme="light"
        >
          <div className={styles.exploreHeaderWrap}>
            <div className={styles.sectionHeaderCenter}>
              <h2 className={styles.sectionTitle}>
                <TextSweepEffect
                  words={["Explore Podcasts by Category"]}
                  sweepMs={1400}
                  finalColor="#0f172a"
                />
              </h2>
              <p className={styles.sectionSubtitle}>
                Here are a few categories of doctor-led radio broadcasts and podcasts that you can explore
              </p>
            </div>
          </div>

          <LibraryDiscoveryDock
            id="radio-directory"
            currentTitle="Community Radio"
            parentLabel="About Narayana Health"
            parentHref="/csr"
            siblingPages={RADIO_SIBLING_PAGES}
            alwaysPinOnScroll={true}
            searchPlaceholder="Search by topic, condition, show or doctor name..."
            searchAriaLabel="Search podcasts"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            gradId="nhSearchPillGradRadio"
            organOptions={radioOrganOptions}
            selectedOrgan={selectedCategory === "all" ? null : selectedCategory}
            onToggleOrgan={(val) => {
              setSelectedCategory(val === selectedCategory ? "all" : val);
            }}
            onClearOrgan={() => setSelectedCategory("all")}
            onOpenMobileFilters={() => setIsFilterSheetOpen(true)}
            mobileFilterLabel="Topics"
            availableLetters={availableLetters}
            selectedLetter={selectedLetter}
            onSelectLetter={setSelectedLetter}
            headingText={dynamicPodcastHeading}
            resultCount={filteredEpisodes.length}
            onResetAll={handleResetRadioFilters}
            headingRightSlot={
              <div className={styles.centeredSortRow} role="tablist" aria-label="Sort podcasts">
                <button
                  type="button"
                  role="tab"
                  aria-selected={sortBy === "latest"}
                  className={`${styles.sortChipBtn} ${sortBy === "latest" ? styles.sortChipBtnActive : ""}`}
                  onClick={() => setSortBy("latest")}
                >
                  <span>Latest</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={sortBy === "listened"}
                  className={`${styles.sortChipBtn} ${sortBy === "listened" ? styles.sortChipBtnActive : ""}`}
                  onClick={() => setSortBy("listened")}
                >
                  <span>Most Listened</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={sortBy === "doctor"}
                  className={`${styles.sortChipBtn} ${sortBy === "doctor" ? styles.sortChipBtnActive : ""}`}
                  onClick={() => setSortBy("doctor")}
                >
                  <span>Doctor Talks</span>
                </button>
                {hasAnyRadioFilter && (
                  <button
                    type="button"
                    className={styles.resetHeaderBtn}
                    onClick={handleResetRadioFilters}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    <span>Reset filters</span>
                  </button>
                )}
              </div>
            }
          >
            {filteredEpisodes.length > 0 ? (
              <div className={styles.episodesGrid}>
                {filteredEpisodes.map((ep) => (
              <article
                key={ep.id}
                className={styles.universalCard}
                onClick={() => handlePlayEpisode(ep)}
              >
                <Image
                  src={warmClinicalImage(ep.image, "card")}
                  alt={ep.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className={styles.cardBgImage}
                />
                <div className={styles.cardAtmosphericScrim} />
                <span className={styles.cardMetaBadge}>
                  <Clock size={11} />
                  <span>{ep.duration}</span>
                </span>

                <div className={styles.cardContent}>
                  <span className={styles.cardCategoryEyebrow}>{ep.category}</span>
                  <h3 className={styles.cardTitle}>
                    <CardTitleText title={ep.title} />
                  </h3>
                  <div className={styles.cardSubReveal}>
                    <div className={styles.cardSubInner}>
                      <p className={styles.cardSub}>
                        {buildCardHoverReading([
                          ep.summary,
                          `Hosted by ${ep.doctor}, ${ep.doctorRole}`,
                          `Broadcast in ${ep.language} · Duration: ${ep.duration} · Aired ${ep.airDate}`,
                          `Over ${ep.listenCount} community listeners`,
                        ])}
                      </p>
                    </div>
                  </div>

                  {/* Dual-Slot Resting vs Hover Action Button */}
                  <div className={styles.cardBottomSlot}>
                    <div className={styles.cardRestingBottom}>
                      <div className={styles.authorGroup}>
                        <div className={styles.authorAvatar}>
                          <Radio size={13} color="#ffffff" />
                        </div>
                        <span className={styles.authorNameText}>{ep.doctor}</span>
                      </div>
                    </div>

                    <div className={styles.cardActions}>
                      <button
                        type="button"
                        className={styles.hoverCtaButton}
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlayEpisode(ep);
                        }}
                      >
                        <Volume2 size={14} />
                        <span>Listen Episode</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
              </div>
            ) : (
              <div className={styles.noResultsBox}>
                <p className={styles.noResultsTitle}>No matching podcasts found</p>
                <p className={styles.noResultsText}>
                  Try adjusting your search query or selecting a different broadcast category.
                </p>
                <button
                  type="button"
                  onClick={handleResetRadioFilters}
                  className={styles.resetHeaderBtn}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>Reset all filters</span>
                </button>
              </div>
            )}
          </LibraryDiscoveryDock>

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
                      <h3 className={styles.filterSheetTitle}>Filter by Topic</h3>
                      <button
                        type="button"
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
                      {radioOrganOptions.map((opt) => {
                        const isActive = selectedCategory === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            className={`${styles.filterSheetItem} ${isActive ? styles.filterSheetItemActive : ""}`}
                            onClick={() => {
                              setSelectedCategory(opt.value);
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
                        setSelectedCategory("all");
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
        </section>

      {/* ──────────────────────────────────────────────────────────────────
          3. CLINICIAN BROADCASTERS (Centered Header + Exact refDoctorCard Standard)
          ────────────────────────────────────────────────────────────────── */}
      <section className={styles.expertsSection}>
        <div className={styles.expertsContainer}>
          {/* Centered Section Header */}
          <div className={styles.sectionHeaderCenter}>
            <h2 className={styles.sectionTitle}>
              <TextSweepEffect
                words={["Radio Hosts & Clinician Broadcasters"]}
                sweepMs={1400}
                finalColor="#0f172a"
              />
            </h2>
            <p className={styles.sectionSubtitle}>
              Senior Narayana Health clinicians answering live patient calls and hosting weekly public health masterclasses
            </p>
          </div>

          {/* 4-Column Doctors Grid using Exact refDoctorCard Specification */}
          <div className={styles.doctorsGrid}>
            {RADIO_BROADCASTERS.map((doc, idx) => (
              <motion.div
                key={doc.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className={styles.refDoctorCard}
              >
                <Image
                  src={doc.image}
                  alt={doc.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className={styles.refDocFullImage}
                />
                <div className={styles.refDocFullGradient} />

                <div className={styles.refDocOverlayContent}>
                  <div className={styles.refDocBottomFlex}>
                    <div className={styles.refDocTextCol}>
                      <h3 className={styles.refDocName} title={doc.name}>
                        {doc.name}
                      </h3>
                      <div className={styles.refDocSpecialty}>{doc.role}</div>
                      <div className={styles.refDocExpRow}>
                        <span>{doc.experience}</span>
                      </div>
                      <div className={styles.refDocHospital} title={doc.hospital}>
                        {doc.hospital}
                      </div>
                    </div>

                    <Link href="/doctors" className={styles.refBookBtnWhite}>
                      Consult
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Centered Clickable Text CTA (Clean Text Only, No Button Frame or Arrow) */}
          <div className={styles.centerActionWrap}>
            <Link href="/doctors" className={styles.viewAllTextLink}>
              <span>View All NH Doctors</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────
          4. WHY TUNE IN BENTO GRID (Centered Header + BlogBentoGrid Parity)
          ────────────────────────────────────────────────────────────────── */}
      <section className={styles.bentoSection}>
        <div className={styles.bentoContainer}>
          <div className={styles.sectionHeaderCenter}>
            <h2 className={styles.sectionTitle}>
              <TextSweepEffect
                words={["Why Tune In to Namma Naadi 90.4 FM"]}
                sweepMs={1600}
                finalColor="#0f172a"
              />
            </h2>
            <p className={styles.sectionSubtitle}>
              World-class clinical expertise, verified healthcare protocols, and grassroots audio accessibility
            </p>
          </div>

          <div className={styles.bentoGrid}>
            {/* Large Card: 14 Hours Daily Airtime & Live Studio */}
            <div className={styles.bentoLargeCard}>
              <Image
                src={warmClinicalImage(COMMUNITY_RADIO_HERO.image, "hero")}
                alt="Broadcast studio"
                fill
                sizes="(max-width: 900px) 100vw, 60vw"
                className={styles.bentoLargeBgImage}
              />
              <div className={styles.bentoLargeContent}>
                <span className={styles.bentoTag}>90.4 FM COMMUNITY FREQUENCY</span>
                <h3 className={styles.bentoLargeHeading}>
                  14 Hours of Daily Public Health Transmission across 400K+ Homes
                </h3>
                <p className={styles.bentoLargeDesc}>
                  Established in January 2017, Namma Naadi (&lsquo;Our Pulse&rsquo;) operates from NH Health City, broadcasting verified clinical knowledge, agrarian updates, and civic advisories across a 10–12 km radius in Anekal Taluk.
                </p>
              </div>
              <div className={styles.bentoLargeFooter}>
                <div>
                  <strong style={{ fontSize: "22px", color: "var(--white)", display: "block" }}>100%</strong>
                  <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>Free-to-Air Public Radio</span>
                </div>
                <div>
                  <strong style={{ fontSize: "22px", color: "var(--white)", display: "block" }}>8,500+</strong>
                  <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>Episodes Broadcasted</span>
                </div>
              </div>
            </div>

            {/* Small Card 1: 100% Doctor-Led Verification */}
            <div className={styles.bentoSmallCard}>
              <div className={styles.bentoSmallIcon}>
                <ShieldCheck size={22} />
              </div>
              <h3 className={styles.bentoSmallHeading}>100% Doctor-Led Clinical Advice</h3>
              <p className={styles.bentoSmallDesc}>
                Every broadcast is authored or co-hosted by board-certified Narayana Health clinicians, dispelling dangerous medical myths and superstitions.
              </p>
            </div>

            {/* Small Card 2: Free Call-in Telephone Consultations */}
            <div className={styles.bentoSmallCard}>
              <div className={styles.bentoSmallIcon}>
                <PhoneCall size={22} />
              </div>
              <h3 className={styles.bentoSmallHeading}>Live Call-In Patient Hotline</h3>
              <p className={styles.bentoSmallDesc}>
                Listeners dial in toll-free during live shows to ask specialist doctors about pediatric fevers, blood pressure, and emergency first aid.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────
          5. PRE-FOOTER CTA BANNER (Universal Narayana Health Banner)
          ────────────────────────────────────────────────────────────────── */}
      <BlogCtaBanner bg="transparent" />
      </div>

      {/* ──────────────────────────────────────────────────────────────────
          6. FLOATING MINI AUDIO PLAYER (Docked when active)
          ────────────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {activeEpisode && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className={styles.floatingPlayerBar}
          >
            <div className={styles.floatingPlayerLeft}>
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className={styles.floatingPlayBtn}
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Pause size={18} /> : <Play size={18} style={{ marginLeft: "2px" }} />}
              </button>
              <div className={styles.floatingTrackInfo}>
                <p className={styles.floatingTrackTitle}>{activeEpisode.title}</p>
                <p className={styles.floatingTrackDoctor}>{activeEpisode.doctor} • {activeEpisode.duration}</p>
              </div>
            </div>

            <div className={styles.floatingPlayerRight}>
              <div className={styles.floatingWave}>
                <span className={styles.floatingWaveBar} />
                <span className={styles.floatingWaveBar} />
                <span className={styles.floatingWaveBar} />
                <span className={styles.floatingWaveBar} />
              </div>
              <a
                href={activeEpisode.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.spotifyBadgeLink}
                title="Open in Spotify"
              >
                <ExternalLink size={16} />
              </a>
              <button
                type="button"
                onClick={() => setActiveEpisode(null)}
                className={styles.closePlayerBtn}
                aria-label="Close player"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ──────────────────────────────────────────────────────────────────
          7. CLINICAL FLOATING SIDE ACTIONS
          ────────────────────────────────────────────────────────────────── */}
      <ClinicalFloatingSideActions
        conditionTitle="Community Radio"
        pulseQuery="I have questions about Narayana Health's Namma Naadi 90.4 FM broadcasts, doctor podcast schedule, and preventive care programs."
        isScrolled={isScrolled && !activeEpisode}
      />
    </motion.main>
  );
}
