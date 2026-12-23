"use client";

import controls from "@/components/ui/ListingControls.module.css";
import LibraryFilterSheet from "@/components/ui/LibraryFilterSheet";
import SpecialityPicker from "@/app/hospitals-clinics/SpecialityPicker";
import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import type { FacilityGallery, LibraryEntry, MediaStory } from "./media";
import {
  Award,
  Building2,
  ChevronDown,
  ChevronUp,
  Cpu,
  SlidersHorizontal,
  Stethoscope,
} from "lucide-react";
import LibraryDiscoveryDock from "@/components/ui/LibraryDiscoveryDock";
import MiniFilterChip from "@/components/ui/MiniFilterChip";
import { directoryPreviews } from "./directoryPreviews";
import FacilityGalleryRow from "./FacilityGalleryRow";
import MediaTile from "./MediaTile";
import {
  resolveSopBucket,
  resolveStorySpecialities,
  SOP_BUCKETS,
  type SopBucketSlug,
} from "./sopBuckets";
import styles from "./MediaExplorer.module.css";
import newsroom from "./NewsMedia.module.css";

type BucketFilter = "all" | SopBucketSlug;

const bucketIcons: Record<SopBucketSlug, typeof Stethoscope> = {
  "clinical-excellence": Stethoscope,
  technology: Cpu,
  "industry-participation": Award,
  "corporate-leadership": Building2,
};

const EMPTY_ORGANS: { label: string; value: string }[] = [];
const EMPTY_PATTERNS: Readonly<Record<string, RegExp>> = {};
const pageSize = 6;

function entryUnits(entry: LibraryEntry): string[] {
  if (!entry.location) return [];
  return entry.location
    .split(" · ")
    .map((part) => part.trim())
    .filter(Boolean);
}

function entrySpecialities(entry: LibraryEntry): string[] {
  return resolveStorySpecialities(entry.story);
}

function subscribeToHash(notify: () => void) {
  window.addEventListener("hashchange", notify);
  window.addEventListener("popstate", notify);
  return () => {
    window.removeEventListener("hashchange", notify);
    window.removeEventListener("popstate", notify);
  };
}

function locationSelected() {
  return ["#network", "#media-directory"].includes(window.location.hash);
}

function selectView(location: boolean) {
  if (location === locationSelected()) return;
  // Keep direct links and Back/Forward without scrolling to the section anchor.
  window.history.pushState(null, "", location ? "#network" : "#explore-media");
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

function ResultsPanel({ children }: { children: ReactNode }) {
  const present = useIsPresent();
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={styles.panel}
      data-exiting={!present || undefined}
      inert={!present}
      initial={{ opacity: reduced ? 1 : 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : duration.moderate, ease: ease.out }}
    >
      {children}
    </motion.div>
  );
}

function FacilityGroup({
  group,
  units,
  previews,
  open,
}: {
  previews: Map<number, MediaStory[]>;
  group: string;
  units: FacilityGallery[];
  open: (value: MediaStory) => void;
}) {
  const [limit, setLimit] = useState(3);
  if (!units.length) return null;
  return (
    <section aria-label={group} className={newsroom.group}>
      <h3>
        {group} <span>({units.length})</span>
      </h3>
      {units.slice(0, limit).map((unit) => (
        <FacilityGalleryRow
          key={unit.id}
          unit={unit}
          previews={previews.get(unit.id) || []}
          open={open}
        />
      ))}
      {limit < units.length && (
        <button className={controls.more} type="button" onClick={() => setLimit(limit + 3)}>
          Show more {group.toLowerCase()}
        </button>
      )}
    </section>
  );
}

interface Props {
  entries: LibraryEntry[];
  onOpen: (story: MediaStory) => void;
  galleries: FacilityGallery[];
}

export default function MediaExplorer({ entries, onOpen, galleries }: Props) {
  const byLocation = useSyncExternalStore(subscribeToHash, locationSelected, () => false);
  const reducedMotion = useReducedMotion();
  const [bucket, setBucket] = useState<BucketFilter>("all");
  const [selectedUnits, setSelectedUnits] = useState<string[]>([]);
  const [selectedSpecialities, setSelectedSpecialities] = useState<string[]>([]);
  const [storyLetter, setStoryLetter] = useState<string | null>(null);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [isStickyFiltersOpen, setIsStickyFiltersOpen] = useState(false);
  const [limit, setLimit] = useState(pageSize);

  const [query, search] = useState("");
  const [letter, selectLetter] = useState<string | null>(null);
  const [storyQuery, searchStories] = useState("");
  const previews = useMemo(() => directoryPreviews(galleries), [galleries]);

  // Location view filtering
  const terms = query.toLowerCase().trim().split(/\s+/);
  const directory = query.trim() ? galleries : galleries.filter((unit) => unit.stories.length > 0);
  const matches = directory.filter((unit) =>
    terms.every((term) => (unit.name + " " + unit.place).toLowerCase().includes(term))
  );
  const initials = (unit: FacilityGallery) => [unit.name[0].toUpperCase(), unit.city[0].toUpperCase()];
  const locationLetters = new Set(matches.flatMap(initials));
  const filteredFacilities = matches.filter((unit) => !letter || initials(unit).includes(letter));

  // Category view filtering: Search -> SOP Bucket -> On-demand Hospital/Unit + Speciality -> A-Z
  const storyTerms = useMemo(
    () => storyQuery.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [storyQuery]
  );

  const searchMatchingStories = useMemo(
    () =>
      entries.filter((entry) => {
        if (!storyTerms.length) return true;
        const { story, location } = entry;
        const text = [
          story.title,
          story.source,
          story.kind,
          story.summary,
          location,
          ...entrySpecialities(entry),
        ]
          .join(" ")
          .toLowerCase();
        return storyTerms.every((term) => text.includes(term));
      }),
    [entries, storyTerms]
  );

  const bucketCounts = useMemo(() => {
    const counts: Record<SopBucketSlug, number> = {
      "clinical-excellence": 0,
      technology: 0,
      "industry-participation": 0,
      "corporate-leadership": 0,
    };
    for (const { story } of searchMatchingStories) {
      counts[resolveSopBucket(story)] += 1;
    }
    return counts;
  }, [searchMatchingStories]);

  const bucketStories = useMemo(
    () =>
      bucket === "all"
        ? searchMatchingStories
        : searchMatchingStories.filter(({ story }) => resolveSopBucket(story) === bucket),
    [bucket, searchMatchingStories]
  );

  // Scoped Hospital/Unit options for the active category
  const storiesForUnitPicker = useMemo(() => {
    if (!selectedSpecialities.length) return bucketStories;
    return bucketStories.filter((entry) => {
      const specs = entrySpecialities(entry);
      return selectedSpecialities.some((spec) => specs.includes(spec));
    });
  }, [bucketStories, selectedSpecialities]);

  const unitOptions = useMemo(() => {
    const set = new Set<string>();
    for (const entry of bucketStories) {
      for (const unit of entryUnits(entry)) set.add(unit);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [bucketStories]);

  const unitCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of storiesForUnitPicker) {
      for (const unit of entryUnits(entry)) {
        counts.set(unit, (counts.get(unit) ?? 0) + 1);
      }
    }
    return counts;
  }, [storiesForUnitPicker]);

  // Scoped Speciality options for the active category
  const storiesForSpecialityPicker = useMemo(() => {
    if (!selectedUnits.length) return bucketStories;
    return bucketStories.filter((entry) => {
      const units = entryUnits(entry);
      return selectedUnits.some((unit) => units.includes(unit));
    });
  }, [bucketStories, selectedUnits]);

  const specialityOptions = useMemo(() => {
    const set = new Set<string>();
    for (const entry of bucketStories) {
      for (const spec of entrySpecialities(entry)) set.add(spec);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [bucketStories]);

  const specialityCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of storiesForSpecialityPicker) {
      for (const spec of entrySpecialities(entry)) {
        counts.set(spec, (counts.get(spec) ?? 0) + 1);
      }
    }
    return counts;
  }, [storiesForSpecialityPicker]);

  const activeUnits = useMemo(
    () => (bucket === "all" ? [] : selectedUnits.filter((u) => unitOptions.includes(u))),
    [bucket, selectedUnits, unitOptions]
  );

  const activeSpecialities = useMemo(
    () => (bucket === "all" ? [] : selectedSpecialities.filter((s) => specialityOptions.includes(s))),
    [bucket, selectedSpecialities, specialityOptions]
  );

  const refinedStories = useMemo(
    () =>
      bucketStories.filter((entry) => {
        if (activeUnits.length > 0) {
          const units = entryUnits(entry);
          if (!activeUnits.some((u) => units.includes(u))) return false;
        }
        if (activeSpecialities.length > 0) {
          const specs = entrySpecialities(entry);
          if (!activeSpecialities.some((s) => specs.includes(s))) return false;
        }
        return true;
      }),
    [bucketStories, activeUnits, activeSpecialities]
  );

  const storyLetters = useMemo(() => {
    const set = new Set<string>();
    for (const { story } of refinedStories) {
      const first = story.title.trim()[0]?.toUpperCase();
      if (first && /^[A-Z]$/.test(first)) set.add(first);
    }
    return set;
  }, [refinedStories]);

  const results = useMemo(() => {
    if (!storyLetter) return refinedStories;
    return refinedStories.filter(
      ({ story }) => story.title.trim()[0]?.toUpperCase() === storyLetter
    );
  }, [refinedStories, storyLetter]);

  const activeBucketMeta =
    bucket === "all" ? null : SOP_BUCKETS.find((b) => b.slug === bucket) ?? null;

  const placeholder = byLocation
    ? "Search hospital, clinic or city"
    : "Search stories, topics or hospitals";

  const handleSelectBucket = (next: BucketFilter) => {
    setBucket(next);
    setSelectedUnits([]);
    setSelectedSpecialities([]);
    setStoryLetter(null);
    setLimit(pageSize);
  };

  const showRefinements =
    !byLocation && bucket !== "all" && (unitOptions.length > 0 || specialityOptions.length > 0);

  const activeFilterCount =
    (bucket !== "all" ? 1 : 0) + activeUnits.length + activeSpecialities.length + (byLocation ? 1 : 0);

  const hasContentFilters =
    bucket !== "all" || activeUnits.length > 0 || activeSpecialities.length > 0;

  const contentHeading = storyLetter
    ? `${activeBucketMeta ? activeBucketMeta.label : "Media stories"} starting with ${storyLetter}`
    : activeBucketMeta
      ? activeBucketMeta.label
      : "All media stories";

  // Segmented toggle beside Search & Browse A–Z
  const viewModeToggle = (
    <div className={styles.modeToggle} role="tablist" aria-label="Browse media view">
      <button
        type="button"
        role="tab"
        aria-selected={!byLocation}
        className={`${styles.modeToggleBtn} ${!byLocation ? styles.modeToggleBtnActive : ""}`}
        onClick={() => selectView(false)}
      >
        Category
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={byLocation}
        className={`${styles.modeToggleBtn} ${byLocation ? styles.modeToggleBtnActive : ""}`}
        onClick={() => selectView(true)}
      >
        Hospitals
      </button>
    </div>
  );

  const filterControls = !byLocation ? (
    <div className={styles.controls}>
      <div className={styles.mobileTriggerRow}>
        <button
          type="button"
          className={`${styles.mobileFilterBtn} ${bucket !== "all" ? styles.mobileFilterBtnActive : ""}`}
          onClick={() => setIsFilterSheetOpen(true)}
          aria-haspopup="dialog"
          aria-label="Filter media categories"
          aria-expanded={isFilterSheetOpen}
        >
          <span className={styles.mobileFilterLabel}>
            <SlidersHorizontal size={14} aria-hidden="true" />
            <span>{activeBucketMeta ? activeBucketMeta.label : `All categories (${searchMatchingStories.length})`}</span>
          </span>
          <span className={styles.mobileFilterRight}>
            {bucket !== "all" && <span className={styles.mobileFilterDot} aria-hidden="true" />}
            <ChevronDown size={14} aria-hidden="true" />
          </span>
        </button>
      </div>

      <div className={styles.filters} role="group" aria-label="Filter media by category">
        <MiniFilterChip
          label={`All (${searchMatchingStories.length})`}
          selected={bucket === "all"}
          onClick={() => handleSelectBucket("all")}
        />
        {SOP_BUCKETS.map((item) => {
          const Icon = bucketIcons[item.slug];
          return (
            <MiniFilterChip
              key={item.slug}
              label={item.label}
              icon={<Icon size={14} />}
              selected={bucket === item.slug}
              onClick={() => handleSelectBucket(item.slug)}
            />
          );
        })}
      </div>

      <AnimatePresence initial={false}>
        {showRefinements && (
          <motion.div
            key="on-demand-refinements"
            className={styles.refinementWrap}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: reducedMotion ? 0 : duration.base, ease: ease.out }}
          >
            <div className={styles.refinementRow} role="group" aria-label="Refine by hospital or speciality">
              {unitOptions.length > 0 && (
                <div className={styles.pickerSlot}>
                  <SpecialityPicker
                    options={unitOptions}
                    selected={activeUnits}
                    counts={unitCounts}
                    organs={EMPTY_ORGANS}
                    organ={null}
                    organPatterns={EMPTY_PATTERNS}
                    entityLabel="Hospitals & units"
                    allLabel="All hospitals"
                    searchPlaceholder="Search hospitals or clinics"
                    countHeading="Stories"
                    countResults={(values) =>
                      values.length
                        ? storiesForUnitPicker.filter((entry) => {
                            const units = entryUnits(entry);
                            return values.some((unit) => units.includes(unit));
                          }).length
                        : storiesForUnitPicker.length
                    }
                    onApply={(values) => {
                      setSelectedUnits(values);
                      setStoryLetter(null);
                      setLimit(pageSize);
                    }}
                  />
                </div>
              )}

              {specialityOptions.length > 0 && (
                <div className={styles.pickerSlot}>
                  <SpecialityPicker
                    options={specialityOptions}
                    selected={activeSpecialities}
                    counts={specialityCounts}
                    organs={EMPTY_ORGANS}
                    organ={null}
                    organPatterns={EMPTY_PATTERNS}
                    entityLabel="Specialities"
                    allLabel="All specialities"
                    searchPlaceholder="Search specialities"
                    countHeading="Stories"
                    countResults={(values) =>
                      values.length
                        ? storiesForSpecialityPicker.filter((entry) => {
                            const specs = entrySpecialities(entry);
                            return values.some((spec) => specs.includes(spec));
                          }).length
                        : storiesForSpecialityPicker.length
                    }
                    onApply={(values) => {
                      setSelectedSpecialities(values);
                      setStoryLetter(null);
                      setLimit(pageSize);
                    }}
                  />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  ) : undefined;

  // Compact single-button trigger for the pinned sticky bar (keeps sticky dock to 1 slim row)
  const stickyFilterToggle = (
    <button
      type="button"
      className={`${styles.stickyFilterBtn} ${
        activeFilterCount > 0 || isStickyFiltersOpen ? styles.stickyFilterBtnActive : ""
      }`}
      onClick={() => setIsStickyFiltersOpen((open) => !open)}
      aria-expanded={isStickyFiltersOpen}
      aria-label={isStickyFiltersOpen ? "Minimize filters" : "Show filters"}
    >
      {isStickyFiltersOpen ? (
        <ChevronUp size={14} aria-hidden="true" />
      ) : (
        <SlidersHorizontal size={14} aria-hidden="true" />
      )}
      <span>{isStickyFiltersOpen ? "Minimize" : "Filters"}</span>
      {!isStickyFiltersOpen && activeFilterCount > 0 && (
        <span className={styles.stickyFilterCount}>{activeFilterCount}</span>
      )}
    </button>
  );

  const stickyExpandedControls = (
    <AnimatePresence initial={false}>
      {isStickyFiltersOpen && (
        <motion.div
          key="sticky-filter-drawer"
          className={styles.stickyDrawer}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
          transition={{ duration: reducedMotion ? 0 : duration.base, ease: ease.out }}
        >
          <div className={styles.stickyDrawerInner}>
            <div className={styles.stickyModeRow}>{viewModeToggle}</div>
            {filterControls}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <section
      id="explore-media"
      aria-labelledby="explore-media-heading"
      className={styles.explorer}
      data-nav-theme="light"
    >
      <header id="network" className={styles.header}>
        <h2 id="explore-media-heading">
          {reducedMotion ? (
            "Explore media"
          ) : (
            <TextSweepEffect words={["Explore media"]} finalColor="var(--news-ink)" />
          )}
        </h2>
      </header>

      <LibraryDiscoveryDock
        currentTitle="Media and News"
        id="media-directory"
        breadcrumbStartId="news-breadcrumb-start"
        showOrgans={false}
        showBreadcrumbSwitcher={false}
        parentLabel="About Narayana Health"
        parentHref="/about-us"
        searchPlaceholder={placeholder}
        searchAriaLabel={placeholder}
        gradId="news-directory-search"
        searchQuery={byLocation ? query : storyQuery}
        onSearchChange={(value) => {
          if (byLocation) {
            search(value);
            selectLetter(null);
          } else {
            searchStories(value);
            setStoryLetter(null);
            setLimit(pageSize);
          }
        }}
        searchFilter={viewModeToggle}
        stickySearchFilter={stickyFilterToggle}
        stickyCompactSingleRow
        availableLetters={byLocation ? locationLetters : storyLetters}
        selectedLetter={byLocation ? letter : storyLetter}
        onSelectLetter={(nextLetter) => {
          if (byLocation) {
            selectLetter(nextLetter);
          } else {
            setStoryLetter(nextLetter);
            setLimit(pageSize);
          }
        }}
        belowSearchControls={filterControls}
        stickyBelowSearchControls={stickyExpandedControls}
        headingText={byLocation ? "Galleries by hospital & unit" : contentHeading}
        resultCount={byLocation ? filteredFacilities.length : results.length}
        hasAdditionalFilters={!byLocation && hasContentFilters}
        onResetAll={() => {
          setIsStickyFiltersOpen(false);
          if (byLocation) {
            search("");
            selectLetter(null);
          } else {
            searchStories("");
            setBucket("all");
            setSelectedUnits([]);
            setSelectedSpecialities([]);
            setStoryLetter(null);
            setLimit(pageSize);
          }
        }}
      >
        <motion.div
          className={styles.panels}
          layout={reducedMotion ? false : "position"}
          layoutDependency={byLocation}
          transition={{ layout: { duration: duration.moderate, ease: ease.out } }}
        >
          <AnimatePresence initial={false}>
            <ResultsPanel key={byLocation ? "location" : "content"}>
              {byLocation ? (
                <div className={newsroom.container}>
                  {["hospital", "clinic"].map((type) => (
                    <FacilityGroup
                      key={type + query + letter}
                      group={type === "hospital" ? "Hospitals" : "Clinics"}
                      previews={previews}
                      units={filteredFacilities.filter((unit) => unit.type === type)}
                      open={onOpen}
                    />
                  ))}
                  {!filteredFacilities.length && (
                    <p className={newsroom.empty} role="status">
                      No galleries match your search. Try another facility or city.
                    </p>
                  )}
                </div>
              ) : (
                <div className={styles.content}>
                  {!results.length && (
                    <p className={newsroom.empty} role="status">
                      No stories match these filters. Try another category, hospital, speciality or search term.
                    </p>
                  )}
                  {results.length > 0 && (
                    <ul
                      className={styles.grid}
                      data-count={Math.min(Math.min(results.length, limit), 3)}
                    >
                      {results.slice(0, limit).map(({ key, story, location }) => (
                        <li key={key}>
                          <MediaTile
                            story={story}
                            attribution={location}
                            onOpen={() => onOpen(story)}
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 46vw, (max-width: 1440px) 30vw, 430px"
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                  {results.length > limit && (
                    <button
                      className={controls.more}
                      type="button"
                      onClick={() => setLimit((value) => value + pageSize)}
                    >
                      Show more stories
                    </button>
                  )}
                </div>
              )}
            </ResultsPanel>
          </AnimatePresence>
        </motion.div>
      </LibraryDiscoveryDock>

      {isFilterSheetOpen && (
        <LibraryFilterSheet
          title="Filter media by category"
          allLabel="All categories"
          allCount={searchMatchingStories.length}
          options={SOP_BUCKETS.map((item) => {
            const Icon = bucketIcons[item.slug];
            return {
              value: item.slug,
              label: item.label,
              icon: <Icon size={16} />,
              count: bucketCounts[item.slug],
            };
          })}
          selected={bucket === "all" ? null : bucket}
          onSelect={(value) => handleSelectBucket((value as SopBucketSlug | null) ?? "all")}
          onDismiss={() => setIsFilterSheetOpen(false)}
        />
      )}
    </section>
  );
}
