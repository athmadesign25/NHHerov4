"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronUp, SlidersHorizontal } from "lucide-react";
import { duration, ease } from "@/lib/motion";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import LibraryDiscoveryDock from "@/components/ui/LibraryDiscoveryDock";
import SpecialityPicker from "@/app/hospitals-clinics/SpecialityPicker";
import controls from "@/components/ui/ListingControls.module.css";
import { LIBRARY_WHITE_PAGE_VARS } from "@/lib/useHeroShrink";
import type { LibraryEntry, MediaStory } from "../../media";
import MediaTile from "../../MediaTile";
import GalleryViewer from "../../GalleryViewer";
import { resolveStorySpecialities, SOP_BUCKETS, type SopBucketMeta } from "../../sopBuckets";
import styles from "./NewsBucket.module.css";

const PAGE_SIZE = 9;
const EMPTY_ORGANS: { label: string; value: string }[] = [];
const EMPTY_PATTERNS: Readonly<Record<string, RegExp>> = {};

interface Props {
  bucket: SopBucketMeta;
  entries: LibraryEntry[];
}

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

export default function NewsBucketDirectory({ bucket, entries }: Props) {
  const [query, setQuery] = useState("");
  const [selectedUnits, setSelectedUnits] = useState<string[]>([]);
  const [selectedSpecialities, setSelectedSpecialities] = useState<string[]>([]);
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [selection, setSelection] = useState<MediaStory | null>(null);
  const [isStickyFiltersOpen, setIsStickyFiltersOpen] = useState(false);
  const reducedMotion = useReducedMotion();

  const terms = useMemo(
    () => query.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [query]
  );

  const textMatches = useMemo(
    () =>
      entries.filter((entry) => {
        if (!terms.length) return true;
        const { story, location } = entry;
        const haystack = [
          story.title,
          story.source,
          story.kind,
          story.summary,
          location,
          ...entrySpecialities(entry),
        ]
          .join(" ")
          .toLowerCase();
        return terms.every((term) => haystack.includes(term));
      }),
    [entries, terms]
  );

  const unitOptions = useMemo(() => {
    const set = new Set<string>();
    for (const entry of entries) {
      for (const unit of entryUnits(entry)) set.add(unit);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [entries]);

  const storiesForUnitPicker = useMemo(() => {
    if (!selectedSpecialities.length) return textMatches;
    return textMatches.filter((entry) => {
      const specs = entrySpecialities(entry);
      return selectedSpecialities.some((spec) => specs.includes(spec));
    });
  }, [textMatches, selectedSpecialities]);

  const unitCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of storiesForUnitPicker) {
      for (const unit of entryUnits(entry)) {
        counts.set(unit, (counts.get(unit) ?? 0) + 1);
      }
    }
    return counts;
  }, [storiesForUnitPicker]);

  const specialityOptions = useMemo(() => {
    const set = new Set<string>();
    for (const entry of entries) {
      for (const spec of entrySpecialities(entry)) set.add(spec);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [entries]);

  const storiesForSpecialityPicker = useMemo(() => {
    if (!selectedUnits.length) return textMatches;
    return textMatches.filter((entry) => {
      const units = entryUnits(entry);
      return selectedUnits.some((unit) => units.includes(unit));
    });
  }, [textMatches, selectedUnits]);

  const specialityCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of storiesForSpecialityPicker) {
      for (const spec of entrySpecialities(entry)) {
        counts.set(spec, (counts.get(spec) ?? 0) + 1);
      }
    }
    return counts;
  }, [storiesForSpecialityPicker]);

  const refinedMatches = useMemo(
    () =>
      textMatches.filter((entry) => {
        if (selectedUnits.length > 0) {
          const units = entryUnits(entry);
          if (!selectedUnits.some((unit) => units.includes(unit))) return false;
        }
        if (selectedSpecialities.length > 0) {
          const specs = entrySpecialities(entry);
          if (!selectedSpecialities.some((spec) => specs.includes(spec))) return false;
        }
        return true;
      }),
    [textMatches, selectedUnits, selectedSpecialities]
  );

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const { story } of refinedMatches) {
      const first = story.title.trim()[0]?.toUpperCase();
      if (first && /^[A-Z]$/.test(first)) set.add(first);
    }
    return set;
  }, [refinedMatches]);

  const visible = useMemo(() => {
    if (!selectedLetter) return refinedMatches;
    return refinedMatches.filter(
      ({ story }) => story.title.trim()[0]?.toUpperCase() === selectedLetter
    );
  }, [refinedMatches, selectedLetter]);

  const hasFilters =
    selectedUnits.length > 0 ||
    selectedSpecialities.length > 0 ||
    Boolean(query.trim()) ||
    Boolean(selectedLetter);

  const headingText = selectedLetter
    ? `${bucket.label} starting with ${selectedLetter}`
    : selectedUnits.length === 1
      ? selectedUnits[0]
      : selectedSpecialities.length === 1
        ? `${selectedSpecialities[0]} stories`
        : hasFilters
          ? `Matching ${bucket.label.toLowerCase()} stories`
          : `All ${bucket.label.toLowerCase()} stories`;

  const activeRefineCount = selectedUnits.length + selectedSpecialities.length;

  const refinementControls =
    unitOptions.length > 0 || specialityOptions.length > 0 ? (
      <div className={styles.refinementRow} role="group" aria-label="Refine by hospital or speciality">
        {unitOptions.length > 0 && (
          <div className={styles.pickerSlot}>
            <SpecialityPicker
              options={unitOptions}
              selected={selectedUnits}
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
                setSelectedLetter(null);
                setLimit(PAGE_SIZE);
              }}
            />
          </div>
        )}

        {specialityOptions.length > 0 && (
          <div className={styles.pickerSlot}>
            <SpecialityPicker
              options={specialityOptions}
              selected={selectedSpecialities}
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
                setSelectedLetter(null);
                setLimit(PAGE_SIZE);
              }}
            />
          </div>
        )}
      </div>
    ) : undefined;

  const stickyFilterButton = refinementControls ? (
    <button
      type="button"
      className={`${styles.stickyFilterBtn} ${
        activeRefineCount > 0 || isStickyFiltersOpen ? styles.stickyFilterBtnActive : ""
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
      {!isStickyFiltersOpen && activeRefineCount > 0 && (
        <span className={styles.stickyFilterCount}>{activeRefineCount}</span>
      )}
    </button>
  ) : null;

  return (
    <div style={LIBRARY_WHITE_PAGE_VARS} className={styles.page} data-nav-theme="light">
      <header className={styles.intro} id={`news-bucket-${bucket.slug}`}>
        <Breadcrumbs
          theme="light"
          placement="page-heading"
          items={[
            { label: "Home", href: "/" },
            { label: "Media and News", href: "/news-media" },
          ]}
          ancestorsOnly
        />
        <h1>{bucket.label}</h1>
        <p>{bucket.description}</p>

        <nav className={styles.bucketNav} aria-label="News and media categories">
          <Link href="/news-media" className={styles.bucketPill}>
            All Media &amp; News
          </Link>
          {SOP_BUCKETS.map((item) => {
            const active = item.slug === bucket.slug;
            const activeRefineCount = selectedUnits.length + selectedSpecialities.length;

  const refinementControls =
    unitOptions.length > 0 || specialityOptions.length > 0 ? (
      <div className={styles.refinementRow} role="group" aria-label="Refine by hospital or speciality">
        {unitOptions.length > 0 && (
          <div className={styles.pickerSlot}>
            <SpecialityPicker
              options={unitOptions}
              selected={selectedUnits}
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
                setSelectedLetter(null);
                setLimit(PAGE_SIZE);
              }}
            />
          </div>
        )}

        {specialityOptions.length > 0 && (
          <div className={styles.pickerSlot}>
            <SpecialityPicker
              options={specialityOptions}
              selected={selectedSpecialities}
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
                setSelectedLetter(null);
                setLimit(PAGE_SIZE);
              }}
            />
          </div>
        )}
      </div>
    ) : undefined;

  const stickyFilterButton = refinementControls ? (
    <button
      type="button"
      className={`${styles.stickyFilterBtn} ${
        activeRefineCount > 0 || isStickyFiltersOpen ? styles.stickyFilterBtnActive : ""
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
      {!isStickyFiltersOpen && activeRefineCount > 0 && (
        <span className={styles.stickyFilterCount}>{activeRefineCount}</span>
      )}
    </button>
  ) : null;

  return (
              <Link
                key={item.slug}
                href={`/news-media/category/${item.slug}`}
                className={`${styles.bucketPill} ${active ? styles.bucketPillActive : ""}`}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <LibraryDiscoveryDock
        id={`${bucket.slug}-directory`}
        currentTitle={bucket.label}
        parentLabel="Media and News"
        parentHref="/news-media"
        searchPlaceholder={`Search ${bucket.label.toLowerCase()} stories...`}
        searchAriaLabel={`Search ${bucket.label.toLowerCase()} stories`}
        searchQuery={query}
        onSearchChange={(value) => {
          setQuery(value);
          setSelectedLetter(null);
          setLimit(PAGE_SIZE);
        }}
        gradId={`news-bucket-${bucket.slug}-search`}
        showOrgans={false}
        showBreadcrumbSwitcher={false}
        hasAdditionalFilters={selectedUnits.length > 0 || selectedSpecialities.length > 0}
        stickySearchFilter={stickyFilterButton}
        stickyCompactSingleRow={Boolean(refinementControls)}
        belowSearchControls={refinementControls}
        stickyBelowSearchControls={
          refinementControls ? (
            <AnimatePresence initial={false}>
              {isStickyFiltersOpen && (
                <motion.div
                  key="bucket-sticky-drawer"
                  className={styles.stickyDrawer}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: reducedMotion ? 0 : duration.base, ease: ease.out }}
                >
                  {refinementControls}
                </motion.div>
              )}
            </AnimatePresence>
          ) : undefined
        }
        availableLetters={availableLetters}
        selectedLetter={selectedLetter}
        onSelectLetter={(letter) => {
          setSelectedLetter(letter);
          setLimit(PAGE_SIZE);
        }}
        headingText={headingText}
        resultCount={visible.length}
        onResetAll={() => {
          setIsStickyFiltersOpen(false);
          setQuery("");
          setSelectedUnits([]);
          setSelectedSpecialities([]);
          setSelectedLetter(null);
          setLimit(PAGE_SIZE);
        }}
      >
        <div className={styles.results}>
          {visible.length > 0 ? (
            <>
              <ul className={styles.cards}>
                {visible.slice(0, limit).map(({ key, story, location }) => (
                  <li key={key}>
                    <MediaTile
                      story={story}
                      attribution={location}
                      onOpen={() => setSelection(story)}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 46vw, (max-width: 1440px) 30vw, 430px"
                    />
                  </li>
                ))}
              </ul>
              {visible.length > limit && (
                <div className={styles.moreWrap}>
                  <button
                    className={controls.more}
                    type="button"
                    onClick={() => setLimit((value) => value + PAGE_SIZE)}
                  >
                    Show more stories
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className={styles.emptyWrap}>
              <div className={styles.empty} role="status">
                <h3>No matching stories</h3>
                <p>
                  Try another search term, clear selected hospitals or specialities, or choose another letter.
                </p>
              </div>
            </div>
          )}
        </div>
      </LibraryDiscoveryDock>

      {selection && <GalleryViewer story={selection} close={() => setSelection(null)} />}
    </div>
  );
}
