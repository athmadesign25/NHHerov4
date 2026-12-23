"use client";

import React, { useState, useEffect, useRef, useMemo, ReactNode } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import { Search, X, ArrowDownAZ, SlidersHorizontal, RotateCcw } from "lucide-react";
import OrganSystemChipsCarousel, { OrganFilterOption } from "./OrganSystemChipsCarousel";
import StickyBreadcrumbBar, { BreadcrumbSiblingPage, BreadcrumbTitleOption } from "./StickyBreadcrumbBar";
import PinnedStickyShell from "./PinnedStickyShell";
import RewriteHeadingText from "./RewriteHeadingText";
import styles from "./LibraryDiscoveryDock.module.css";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export interface SubFilterChipOption {
  id: string;
  label: string;
}

interface LibraryDiscoveryDockProps {
  breadcrumbStartId?: string;
  defaultAlphaOpen?: boolean;
  id?: string;
  followsHero?: boolean;
  currentTitle: string;
  parentLabel?: string;
  parentHref?: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  gradId: string;
  organOptions?: OrganFilterOption[];
  selectedOrgan?: string | null;
  onToggleOrgan?: (val: string) => void;
  onClearOrgan?: () => void;
  onOpenMobileFilters?: () => void;
  mobileFilterLabel?: string;
  siblingPages?: BreadcrumbSiblingPage[];
  showOrgans?: boolean;
  showBreadcrumbSwitcher?: boolean;
  titleOptions?: BreadcrumbTitleOption[];
  activeTitleId?: string;
  onSelectTitleOption?: (id: string) => void;
  topSlot?: ReactNode;
  searchPrefix?: ReactNode;
  searchFilter?: ReactNode;
  stickySearchFilter?: ReactNode;
  belowSearchControls?: ReactNode;
  stickyBelowSearchControls?: ReactNode;
  stickyCompactSingleRow?: boolean;
  appliedFilters?: ReactNode;
  hasAdditionalFilters?: boolean;
  subFilterChips?: readonly SubFilterChipOption[];
  subFiltersBelowOrgans?: boolean;
  subFilterLabel?: string;
  selectedSubFilter?: string;
  onSelectSubFilter?: (id: string) => void;
  availableLetters?: Set<string>;
  selectedLetter?: string | null;
  onSelectLetter?: (letter: string | null) => void;
  headingText: string;
  headingDescription?: string;
  resultCount: number;
  centeredHeading?: boolean;
  headingRightSlot?: ReactNode;
  isApiLoading?: boolean;
  onResetAll: () => void;
  alwaysPinOnScroll?: boolean;
  enableSticky?: boolean;
  stickyElevated?: boolean;
  children: ReactNode;
}

/**
 * Shared Discovery, Filter & Sticky Dock wrapper across Health Library directory pages:
 * - Uniform 184px desktop horizontal padding & Desktop Sticky Line 2 (Adult/Pediatric + Mini-Pills)
 * - Polished A-Z (ABCD) filter bar & Frosted-Glass PinnedStickyShell background
 * - Compact 2-row MWeb Search + [Organs] + [A-Z] + Sub-Chips bar
 * - Result actions and a shared reset for active filters
 */
export default function LibraryDiscoveryDock({
  breadcrumbStartId,
  defaultAlphaOpen = false,
  id = "library-directory",
  followsHero = false,
  currentTitle,
  parentLabel = "Health Library",
  parentHref,
  searchPlaceholder,
  searchAriaLabel,
  searchQuery,
  onSearchChange,
  gradId,
  organOptions = [],
  selectedOrgan = null,
  onToggleOrgan = () => {},
  onClearOrgan = () => {},
  onOpenMobileFilters,
  mobileFilterLabel = "Organs",
  siblingPages,
  showOrgans = true,
  showBreadcrumbSwitcher = true,
  titleOptions,
  activeTitleId,
  onSelectTitleOption,
  topSlot,
  searchPrefix,
  searchFilter,
  stickySearchFilter,
  belowSearchControls,
  stickyBelowSearchControls,
  stickyCompactSingleRow = false,
  appliedFilters,
  hasAdditionalFilters,
  subFilterChips = [],
  subFiltersBelowOrgans = false,
  subFilterLabel = "Additional filters",
  selectedSubFilter = "all",
  onSelectSubFilter,
  availableLetters,
  selectedLetter = null,
  onSelectLetter,
  headingText,
  headingDescription,
  resultCount,
  centeredHeading = false,
  headingRightSlot,
  isApiLoading = false,
  onResetAll,
  alwaysPinOnScroll = true,
  enableSticky = true,
  stickyElevated = false,
  children,
}: LibraryDiscoveryDockProps) {
  const reducedMotion = useReducedMotion();
  const [isF5AlphaOpen, setIsF5AlphaOpen] = useState(defaultAlphaOpen);
  const [isSecondaryRevealed, setIsSecondaryRevealed] = useState(false);
  const [isStickyPinned, setIsStickyPinned] = useState(false);
  const [isBreadcrumbOnly, setIsBreadcrumbOnly] = useState(false);
  const stickySentinelRef = useRef<HTMLDivElement>(null);
  const stickyEndSentinelRef = useRef<HTMLDivElement>(null);

  const resolvedStickySearchFilter =
    stickySearchFilter !== undefined ? stickySearchFilter : searchFilter;
  const resolvedStickyBelowControls =
    stickyBelowSearchControls !== undefined ? stickyBelowSearchControls : belowSearchControls;

  const hasLetters = Boolean(availableLetters && onSelectLetter);
  const hasSubFilter = Boolean(subFilterChips.length > 0 && selectedSubFilter !== "all");
  const hasAnyActiveFilter = Boolean(
    hasAdditionalFilters || selectedOrgan || hasSubFilter || selectedLetter || searchQuery.trim()
  );

  const currentOrganShortLabel = useMemo(() => {
    if (!selectedOrgan) return null;
    const match = organOptions.find((o) => o.value === selectedOrgan);
    return match ? (match.shortLabel || match.label) : selectedOrgan;
  }, [selectedOrgan, organOptions]);

  // Smooth slow reveal on scroll > 48px, gracefully tucking back at scroll top <= 8px when unfiltered
  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncReveal = () => {
      const sy = window.scrollY;
      const hasSecondaryFilter = Boolean(selectedOrgan) || hasSubFilter;
      if (sy > 48 || hasSecondaryFilter) {
        setIsSecondaryRevealed(true);
      } else if (sy <= 8 && !hasSecondaryFilter && !isF5AlphaOpen && !selectedLetter && !searchQuery.trim()) {
        setIsSecondaryRevealed(false);
      }
    };
    syncReveal();
    window.addEventListener("scroll", syncReveal, { passive: true });
    return () => window.removeEventListener("scroll", syncReveal);
  }, [selectedOrgan, hasSubFilter, isF5AlphaOpen, selectedLetter, searchQuery]);

  // Detect when in-flow filters exit above top bar, and un-dock before footer (or collapse to breadcrumb if alwaysPinOnScroll)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!enableSticky) {
      setIsStickyPinned(false);
      setIsBreadcrumbOnly(false);
      return;
    }
    const breadcrumbStart = breadcrumbStartId ? document.getElementById(breadcrumbStartId) : null;
    const updateSticky = () => {
      const topEl = stickySentinelRef.current;
      const endEl = stickyEndSentinelRef.current;
      if (!topEl) return;
      const topY = topEl.getBoundingClientRect().top;
      const endY = endEl ? endEl.getBoundingClientRect().top : Infinity;
      const nearFooter =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 420;

      if (alwaysPinOnScroll) {
        const startY = breadcrumbStart?.getBoundingClientRect().top ?? topY;
        setIsStickyPinned(startY <= 92 && !nearFooter);
        setIsBreadcrumbOnly(topY > 92 || endY <= 120);
      } else {
        setIsStickyPinned(topY <= 92 && endY > 140 && !nearFooter);
        setIsBreadcrumbOnly(false);
      }
    };
    updateSticky();
    window.addEventListener("scroll", updateSticky, { passive: true });
    window.addEventListener("resize", updateSticky, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateSticky);
      window.removeEventListener("resize", updateSticky);
    };
  }, [alwaysPinOnScroll, enableSticky, breadcrumbStartId]);

  const handleFullReset = () => {
    setIsF5AlphaOpen(false);
    onResetAll();
  };

  const renderSearchBar = (includeGradSvg: boolean = true) => (
    <div className={styles.searchContainer}>
      <div className={styles.searchRow}>
        <div className={styles.searchBoxWrap}>
          <div className={styles.animatedBorderOutline} aria-hidden="true" />
          <div className={styles.searchBox}>
            {includeGradSvg && (
              <svg width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }} aria-hidden="true">
                <defs>
                  <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: "var(--dyn-search-grad-3, #00C4FF)" }} />
                    <stop offset="50%" style={{ stopColor: "var(--dyn-search-grad-2, #8B5CF6)" }} />
                    <stop offset="100%" style={{ stopColor: "var(--dyn-search-grad-1, #ED1C24)" }} />
                  </linearGradient>
                </defs>
              </svg>
            )}
            {searchPrefix}
            <Search
              size={18}
              strokeWidth={2.0}
              className={styles.searchIcon}
              style={{ stroke: `url(#${gradId})` }}
            />
            <input
              type="search"
              placeholder={searchPlaceholder}
              className={styles.searchInput}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={event => {
                if (event.key === "Escape" && searchQuery) {
                  event.preventDefault();
                  onSearchChange("");
                }
              }}
              aria-label={searchAriaLabel}
            />
            {searchQuery && (
              <button
                type="button"
                className={styles.clearSearchBtn}
                onClick={event => {
                  const input = event.currentTarget.previousElementSibling;
                  if (input instanceof HTMLInputElement) input.focus({ preventScroll: true });
                  onSearchChange("");
                }}
                aria-label="Clear search input"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const appliedFilterRow = appliedFilters && <div className={styles.filterBlockUnit}>{appliedFilters}</div>;

  const renderSubFilterRow = () => subFilterChips.length > 0 && onSelectSubFilter && (
    <div className={`${styles.filterBlockUnit} ${subFiltersBelowOrgans ? styles.lowerSubFilters : styles.desktopOnlySubFilters}`}>
      <div className={styles.chipsRow} role="group" aria-label={subFilterLabel}>
        {subFilterChips.map((chip) => {
          const isSelected = selectedSubFilter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              className={subFiltersBelowOrgans ? styles.facilityTypeChip : `${styles.subFilterChip} ${isSelected ? styles.subFilterChipActive : ""}`}
              onClick={() => onSelectSubFilter(isSelected ? "all" : chip.id)}
              aria-pressed={isSelected}
              data-selected={isSelected ? "true" : undefined}
            >
              <span>{chip.label}</span>
              {isSelected && <X size={14} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderUtilityControls = (inSticky: boolean) => (
    <div className={styles.rightUtilityGroup}>
      {showOrgans && onOpenMobileFilters && (
        <button
          type="button"
          className={`${styles.mobileFilterBtn} ${styles.mobileFilterBtnUnified} ${
            selectedOrgan ? styles.mobileFilterBtnActive : ""
          }`}
          onClick={onOpenMobileFilters}
          aria-haspopup="dialog"
          aria-label={`Filter by ${mobileFilterLabel.toLowerCase()}`}
        >
          <SlidersHorizontal size={14} aria-hidden="true" />
          <span>{currentOrganShortLabel || mobileFilterLabel}</span>
          {selectedOrgan && <span className={styles.mobileFilterDot} />}
        </button>
      )}

      {hasLetters && onSelectLetter && (
        <button
          type="button"
          className={`${styles.alphaTriggerBtn} ${
            selectedLetter || isF5AlphaOpen ? styles.alphaTriggerBtnActive : ""
          }`}
          onClick={() => setIsF5AlphaOpen((prev) => !prev)}
          aria-expanded={isF5AlphaOpen}
          aria-controls={isF5AlphaOpen ? `${id}-alphabet-${inSticky ? "pinned" : "inline"}` : undefined}
          title="Jump by starting letter (A–Z)"
        >
          <span className={styles.alphaSolidBadge} aria-hidden="true">
            <ArrowDownAZ size={14} strokeWidth={2.4} />
          </span>
          <ArrowDownAZ size={14} className={styles.mobileAlphaIcon} aria-hidden="true" />
          <span className={styles.alphaBtnDesktopText}>
            {selectedLetter ? `A–Z · ${selectedLetter}` : "Browse A–Z"}
          </span>
          <span className={styles.alphaBtnMobileText}>
            {selectedLetter ? `A–Z · ${selectedLetter}` : "A–Z"}
          </span>

        </button>
      )}

      {subFilterChips.length > 0 && onSelectSubFilter && !inSticky && !subFiltersBelowOrgans && (
        <div
          className={styles.mobileInlineChipsWrap}
          role="group"
          aria-label={subFilterLabel}
        >
          {subFilterChips.map((chip) => {
            const isSelected = selectedSubFilter === chip.id;
            return (
              <button
                key={`m-${chip.id}`}
                type="button"
                className={`${styles.subFilterChip} ${isSelected ? styles.subFilterChipActive : ""}`}
                onClick={() => onSelectSubFilter(isSelected ? "all" : chip.id)}
                aria-pressed={isSelected}
                data-selected={isSelected ? "true" : undefined}
              >
                <span>{chip.label}</span>
                {isSelected && <X size={13} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderAlphabetStrip = (inSticky: boolean) =>
    hasLetters && availableLetters && onSelectLetter ? (
      <AnimatePresence initial={false}>
        {isF5AlphaOpen && (
          <motion.div
            id={`${id}-alphabet-${inSticky ? "pinned" : "inline"}`}
            className={styles.alphaDrawerWrap}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div className={styles.typoAlphaRail} role="group" aria-label="Filter by starting letter">
              <button
                type="button"
                className={`${styles.typoAlphaBtn} ${styles.typoAlphaAllBtn} ${selectedLetter === null ? styles.typoAlphaBtnActive : ""}`}
                aria-pressed={selectedLetter === null}
                onClick={() => onSelectLetter(null)}
              >
                All
              </button>
              {ALPHABET.map((char) => {
                const isAvail = availableLetters.has(char);
                const isSel = selectedLetter === char;
                return (
                  <button
                    key={char}
                    type="button"
                    aria-pressed={isSel}
                    disabled={!isAvail && !isSel}
                    className={`${styles.typoAlphaBtn} ${isSel ? styles.typoAlphaBtnActive : ""} ${
                      !isAvail && !isSel ? styles.typoAlphaBtnDisabled : ""
                    }`}
                    onClick={() => onSelectLetter(isSel ? null : char)}
                  >
                    {char}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    ) : null;

  return (
    <div id={id} className={styles.directoryStickyScope} data-follows-hero={followsHero || undefined} data-nav-theme="light">
      {topSlot}

      {/* ─── IN-FLOW FILTERS SECTION (ZERO CARD JUMP ON STICKY PIN) ─── */}
      <div className={styles.inFlowFilterHeader} data-hero-search={followsHero ? "v5" : undefined}>
        <div className={styles.stickyFilterHeaderInner} data-discovery-toolbar data-secondary-revealed={isSecondaryRevealed}>
          {/* Level 1 Row: Search + Unified Filter Toolbar (Organs + Browse A–Z + Sub-Filter Chips) */}
          <div className={styles.filterBlockUnit}>
            <div className={styles.topUnifiedBar} data-with-search-filter={searchFilter ? true : undefined}>
              {renderSearchBar(true)}
              {searchFilter}
              {renderUtilityControls(false)}
            </div>

            {belowSearchControls}
            {renderAlphabetStrip(false)}
          </div>

          {/* Secondary Filters: Slow, calm entrance on scroll over white canvas */}
          {(showOrgans || (subFilterChips.length > 0 && onSelectSubFilter)) && (
            <motion.div
              initial={false}
              inert={!isSecondaryRevealed}
              animate={{
                height: isSecondaryRevealed ? "auto" : 0,
                opacity: isSecondaryRevealed ? 1 : 0,
                y: isSecondaryRevealed ? 0 : -10,
              }}
              transition={{
                height: {
                  duration: isSecondaryRevealed ? 0.82 : 0.72,
                  delay: isSecondaryRevealed ? 0 : 0.16,
                  ease: [0.22, 1, 0.36, 1],
                },
                opacity: {
                  duration: isSecondaryRevealed ? 0.68 : 0.44,
                  delay: isSecondaryRevealed ? 0.14 : 0,
                  ease: [0.22, 1, 0.36, 1],
                },
                y: {
                  duration: isSecondaryRevealed ? 0.76 : 0.52,
                  ease: [0.22, 1, 0.36, 1],
                },
              }}
              style={{
                overflow: "hidden",
                pointerEvents: isSecondaryRevealed ? "auto" : "none",
              }}
            >
              {(showOrgans || (!subFiltersBelowOrgans && subFilterChips.length > 0 && onSelectSubFilter)) && (
                <div className={styles.secondaryFiltersSmoothWrap}>
                  {showOrgans && (
                    <OrganSystemChipsCarousel
                      variant="circle"
                      showHeader={false}
                      showAllOption
                      filterLabel={mobileFilterLabel}
                      options={organOptions}
                      selectedOrgan={selectedOrgan}
                      onSelectOrgan={(val) => {
                        if (val === null) onClearOrgan();
                        else onToggleOrgan(val);
                      }}
                    />
                  )}

                  {!subFiltersBelowOrgans && renderSubFilterRow()}
                </div>
              )}
              {subFiltersBelowOrgans && renderSubFilterRow()}
            </motion.div>
          )}
          {appliedFilterRow}
        </div>
      </div>

      {/* Sentinel marking top sticky transition */}
      {enableSticky && (
        <>
          <div ref={stickySentinelRef} className={styles.stickySentinel} aria-hidden="true" />

          {/* ─── FROSTED BLURRED FIXED STICKY DOCK (BREADCRUMB + COMPACT SEARCH + LINE 2) ─── */}
          <PinnedStickyShell
            isPinned={isStickyPinned}
            motionKey={`${gradId}-sticky-dock`}
            gradientBlur={!isBreadcrumbOnly}
            elevated={stickyElevated}
          >
            <StickyBreadcrumbBar
              currentTitle={currentTitle}
              parentLabel={parentLabel}
              parentHref={parentHref}
              siblingPages={siblingPages}
              activeFilterLabel={currentOrganShortLabel}
              showCurrentTitleSwitcher={showBreadcrumbSwitcher}
              titleOptions={titleOptions}
              activeTitleId={activeTitleId}
              onSelectTitleOption={onSelectTitleOption}
            />

            <AnimatePresence>
              {!isBreadcrumbOnly && (
                <motion.div
                  key="sticky-panel-inner"
                  className={styles.stickyPanelInner}
                  data-discovery-toolbar
                  initial={{ height: "auto", opacity: 1 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0, overflow: "hidden" }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                >
                  {/* Line 1: Compact Search + Organs + Browse A–Z + Sub-Filter Chips */}
                  <div className={styles.filterBlockUnit}>
                    <div
                      className={styles.topUnifiedBar}
                      data-with-search-filter={resolvedStickySearchFilter ? true : undefined}
                      data-sticky-compact-row={stickyCompactSingleRow ? true : undefined}
                    >
                      {renderSearchBar(false)}
                      {resolvedStickySearchFilter}
                      {renderUtilityControls(true)}
                    </div>

                    {resolvedStickyBelowControls}
                    {renderAlphabetStrip(true)}
                  </div>

                  {/* Line 2: Segmented Adult / Pediatric toggle + Mini-Circle Organ Pills (Desktop) */}
                  {(showOrgans || (!subFiltersBelowOrgans && subFilterChips.length > 0)) && (
                    <div className={styles.stickyLine2Wrapper}>
                      {!subFiltersBelowOrgans && subFilterChips.length > 0 && onSelectSubFilter && (
                        <div
                          className={styles.stickyLine2LeftGroup}
                          role="group"
                          aria-label={subFilterLabel}
                        >
                          <div className={styles.stickySegmentedPills}>
                            {subFilterChips.map((chip) => {
                              const isSelected = selectedSubFilter === chip.id;
                              return (
                                <button
                                  key={`sticky-sub-${chip.id}`}
                                  type="button"
                                  className={`${styles.stickySegmentedBtn} ${
                                    isSelected ? styles.stickySegmentedBtnActive : ""
                                  }`}
                                  onClick={() => onSelectSubFilter(isSelected ? "all" : chip.id)}
                                  aria-pressed={isSelected}
                                >
                                  <span>{chip.label}</span>
                                  {isSelected && (
                                    <X size={12} className={styles.stickySegmentedClose} aria-hidden="true" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                          <span className={styles.stickyLine2Divider} aria-hidden="true" />
                        </div>
                      )}

                      {showOrgans && (
                        <OrganSystemChipsCarousel
                          variant="mini-pills"
                          showHeader={false}
                          showAllOption
                          className={styles.mobileHideMiniPills}
                          filterLabel={mobileFilterLabel}
                          options={organOptions}
                          selectedOrgan={selectedOrgan}
                          onSelectOrgan={(val) => {
                            if (val === null) onClearOrgan();
                            else onToggleOrgan(val);
                          }}
                          hasLeftSubFilters={!subFiltersBelowOrgans && subFilterChips.length > 0}
                        />
                      )}
                    </div>
                  )}
                  {subFiltersBelowOrgans && renderSubFilterRow()}
                  {appliedFilterRow}
                </motion.div>
              )}
            </AnimatePresence>
          </PinnedStickyShell>
        </>
      )}

      {/* Animated Dynamic Heading + Reset Filters CTA Fallback */}
      <motion.div className={styles.discoveryZoneWrap} layout={belowSearchControls && !reducedMotion ? "position" : false}
        layoutDependency={headingText} transition={{ layout: { duration: duration.moderate, ease: ease.out } }}>
        <div className={styles.dynamicHeadingSection}>
          <div className={styles.dynamicHeadingTopRow} data-centered={centeredHeading || undefined}>
            <h2 className={styles.dynamicResultsTitle}>
              <RewriteHeadingText text={headingText} />{" "}
              <span className={styles.dynamicResultsCount}>({resultCount})</span>
            </h2>

            {(headingRightSlot || hasAnyActiveFilter) && (
              <div className={styles.headingRightSlotWrap}>
                {headingRightSlot}
                <AnimatePresence>
                  {hasAnyActiveFilter && (
                    <motion.button
                      key="reset-filters-header-cta"
                      type="button"
                      className={styles.resetHeaderBtn}
                      onClick={handleFullReset}
                      initial={{ opacity: 0, scale: 0.94, x: 8 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.94, x: 8 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {appliedFilters === undefined && <RotateCcw size={13} aria-hidden="true" />}
                      <span>Reset filters</span>
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {headingDescription && <p className={styles.headingDescription}>{headingDescription}</p>}
          {isApiLoading && (
            <div className={styles.apiPulseBar}>
              <div className={styles.apiPulseIndicator} />
            </div>
          )}
        </div>
      </motion.div>

      {/* Cards Grid & Content */}
      {children}

      {/* Bottom Sticky Exit Sentinel */}
      <div ref={stickyEndSentinelRef} className={styles.stickySentinel} aria-hidden="true" />
    </div>
  );
}
