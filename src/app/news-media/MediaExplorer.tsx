"use client";

import controls from "@/components/ui/ListingControls.module.css";
import modeStyles from "@/app/search/doctors/DoctorListingControls.module.css";
import LibraryFilterSheet from "@/components/ui/LibraryFilterSheet";
import { useId, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import type { FacilityGallery, LibraryEntry, MediaStory } from "./media";
import { Award, BookOpen, Headphones, HeartHandshake, LayoutGrid, MapPin, Newspaper, Play, SlidersHorizontal } from "lucide-react";
import LibraryDiscoveryDock from "@/components/ui/LibraryDiscoveryDock";
import MiniFilterChip from "@/components/ui/MiniFilterChip";
import { directoryPreviews } from "./directoryPreviews";
import FacilityGalleryRow from "./FacilityGalleryRow";
import MediaTile from "./MediaTile";
import styles from "./MediaExplorer.module.css";
import newsroom from "./NewsMedia.module.css";

const filters = {
  All: () => true,
  Videos: (story: MediaStory) => Boolean(story.videoId) || story.kind === "Video",
  Podcasts: (story: MediaStory) => story.kind === "Podcast",
  "Blogs & articles": (story: MediaStory) => ["Blog", "Article"].includes(story.kind),
  "News & press": (story: MediaStory) => ["News", "Press coverage", "Press release"].includes(story.kind),
  Achievements: (story: MediaStory) => ["Award", "Achievement"].includes(story.kind),
  "Community activities": (story: MediaStory) => ["Community event", "Community health", "CSR · Community radio", "Community radio"].includes(story.kind),
} satisfies Record<string, (story: MediaStory) => boolean>;

type Category = keyof typeof filters;
const categories = Object.keys(filters) as Category[];
const icons = {
  All: null, Videos: Play, Podcasts: Headphones, "Blogs & articles": BookOpen,
  "News & press": Newspaper, Achievements: Award, "Community activities": HeartHandshake,
};
const pageSize = 6;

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
  return <motion.div className={styles.panel} data-exiting={!present || undefined} inert={!present}
    initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    transition={{ duration: reduced ? 0 : duration.moderate, ease: ease.out }}>
    {children}
  </motion.div>;
}

function FacilityGroup({ group, units, previews, open }: { previews: Map<number, MediaStory[]>; group: string; units: FacilityGallery[]; open: (value: MediaStory) => void }) {
  const [limit, setLimit] = useState(3);
  if (!units.length) return null;
  return <section aria-label={group} className={newsroom.group}>
    <h3>{group} <span>({units.length})</span></h3>
    {units.slice(0,limit).map(unit => <FacilityGalleryRow key={unit.id} unit={unit} previews={previews.get(unit.id) || []} open={open} />)}
    {limit < units.length && <button className={controls.more} onClick={() => setLimit(limit + 3)}>Show more {group.toLowerCase()}</button>}
  </section>;
}

interface Props {
  entries: LibraryEntry[];
  onOpen: (story: MediaStory) => void;
  galleries: FacilityGallery[];
}

function MediaViewToggle({ byLocation }: { byLocation: boolean }) {
  const name = useId();
  return (
    <fieldset className={`${modeStyles.mode} ${styles.viewToggle}`} data-location={byLocation}>
      <legend className={modeStyles.srOnly}>Browse media</legend>
      <span className={`${modeStyles.modeIndicator} ${styles.viewIndicator}`} aria-hidden="true" />
      {(["content", "location"] as const).map(view => {
        const location = view === "location";
        const Icon = location ? MapPin : LayoutGrid;
        return (
          <label key={view} className={modeStyles.modeOption}>
            <input type="radio" name={name} value={view} checked={byLocation === location}
              onChange={() => selectView(location)} />
            <span className={modeStyles.modeLabel}>
              <Icon size={16} aria-hidden="true" />
              {location ? "By location" : "By content"}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

export default function MediaExplorer({ entries, onOpen, galleries }: Props) {
  const byLocation = useSyncExternalStore(subscribeToHash, locationSelected, () => false);
  const reducedMotion = useReducedMotion();
  const [category, setCategory] = useState<Category>("All");
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [limit, setLimit] = useState(pageSize);

  const [query, search] = useState("");
  const [letter, selectLetter] = useState<string | null>(null);
  const [storyQuery, searchStories] = useState("");
  const previews = useMemo(() => directoryPreviews(galleries), [galleries]);
  const terms = query.toLowerCase().trim().split(/\s+/);
  const directory = query.trim() ? galleries : galleries.filter(unit => unit.stories.length > 0);
  const matches = directory.filter(unit => terms.every(term => (unit.name + " " + unit.place).toLowerCase().includes(term)));
  const initials = (unit: FacilityGallery) => [unit.name[0].toUpperCase(), unit.city[0].toUpperCase()];
  const letters = new Set(matches.flatMap(initials));
  const filtered = matches.filter(unit => !letter || initials(unit).includes(letter));
  const storyTerms = storyQuery.trim().toLowerCase().split(/\s+/);
  const matchingStories = entries.filter(({ story, location }) => {
    const text = [story.title, story.source, story.kind, story.summary, location].join(" ").toLowerCase();
    return storyTerms.every(term => text.includes(term));
  });
  const categoryCounts = useMemo(() => {
    const counts = {} as Record<Category, number>;
    for (const name of categories) {
      counts[name] = matchingStories.filter(({ story }) => filters[name](story)).length;
    }
    return counts;
  }, [matchingStories]);
  const results = matchingStories.filter(({ story }) => filters[category](story));
  const placeholder = byLocation ? "Search by hospital, clinic or city" : "Search stories, topics or hospitals";

  const filterControls = (
    <div className={styles.controls}>
      <div className={styles.viewsRow}>
        <MediaViewToggle byLocation={byLocation} />
        {!byLocation && (
          <button
            type="button"
            className={`${styles.mobileFilterBtn} ${category !== "All" ? styles.mobileFilterBtnActive : ""}`}
            onClick={() => setIsFilterSheetOpen(true)}
            aria-haspopup="dialog"
            aria-label="Filter media categories"
            aria-expanded={isFilterSheetOpen}
          >
            <SlidersHorizontal size={14} aria-hidden="true" />
            <span>{category === "All" ? "Filter" : category}</span>
            {category !== "All" && <span className={styles.mobileFilterDot} aria-hidden="true" />}
          </button>
        )}
      </div>
      {!byLocation && (
        <div className={styles.filters} role="group" aria-label="Filter media by category">
          {categories.map(name => {
            const Icon = icons[name];
            return <MiniFilterChip key={name} label={name === "All" ? `All (${matchingStories.length})` : name}
              icon={Icon && <Icon size={14} />} selected={category === name} onClick={() => {
                setCategory(name);
                setLimit(pageSize);
              }} />;
          })}
        </div>
      )}
    </div>
  );

  return (
    <section id="explore-media" aria-labelledby="explore-media-heading" className={styles.explorer} data-nav-theme="light">
      <header id="network" className={styles.header}>
        <h2 id="explore-media-heading">
          {reducedMotion ? "Explore media" : <TextSweepEffect words={["Explore media"]} finalColor="var(--news-ink)" />}
        </h2>
      </header>
      <LibraryDiscoveryDock currentTitle="Media and News" id="media-directory" breadcrumbStartId="news-breadcrumb-start" showOrgans={false} showBreadcrumbSwitcher={false}
        parentLabel="About Narayana Health" parentHref="/about-us" searchPlaceholder={placeholder} searchAriaLabel={placeholder} gradId="news-directory-search"
        searchQuery={byLocation ? query : storyQuery}
        onSearchChange={value => {
          if (byLocation) { search(value); selectLetter(null); }
          else { searchStories(value); setLimit(pageSize); }
        }}
        availableLetters={byLocation ? letters : undefined} selectedLetter={byLocation ? letter : null}
        onSelectLetter={selectLetter} belowSearchControls={filterControls}
        headingText={byLocation ? "Galleries by location" : "Media stories"}
        resultCount={byLocation ? filtered.length : results.length} hasAdditionalFilters={!byLocation && category !== "All"}
        onResetAll={() => {
          if (byLocation) { search(""); selectLetter(null); }
          else { searchStories(""); setCategory("All"); setLimit(pageSize); }
        }}>
        <motion.div className={styles.panels} layout={reducedMotion ? false : "position"} layoutDependency={byLocation}
          transition={{ layout: { duration: duration.moderate, ease: ease.out } }}>
          <AnimatePresence initial={false}>
            <ResultsPanel key={byLocation ? "location" : "content"}>
              {byLocation ? (
                <div className={newsroom.container}>
                  {["hospital", "clinic"].map(type => <FacilityGroup key={type + query + letter} group={type === "hospital" ? "Hospitals" : "Clinics"}
                    previews={previews} units={filtered.filter(unit => unit.type === type)} open={onOpen} />)}
                  {!filtered.length && <p className={newsroom.empty} role="status">No galleries match your search. Try another facility or city.</p>}
                </div>
              ) : (
                <div className={styles.content}>
                  {!results.length && <p className={newsroom.empty} role="status">No stories match these filters. Try another category or search term.</p>}
                  {results.length > 0 && (
                    <ul className={styles.grid} data-count={Math.min(Math.min(results.length, limit), 3)}>
                      {results.slice(0, limit).map(({ key, story, location }) => (
                        <li key={key}>
                          <MediaTile story={story} attribution={location} onOpen={() => onOpen(story)}
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 46vw, (max-width: 1440px) 30vw, 430px" />
                        </li>
                      ))}
                    </ul>
                  )}
                  {results.length > limit && (
                    <button className={controls.more} type="button" onClick={() => setLimit(value => value + pageSize)}>Show more stories</button>
                  )}
                </div>
              )}
            </ResultsPanel>
          </AnimatePresence>
        </motion.div>
      </LibraryDiscoveryDock>

      {isFilterSheetOpen && (
        <LibraryFilterSheet
          title="Filter media by category" allLabel="All categories" allCount={categoryCounts.All}
          options={categories.filter(name => name !== "All").map(name => {
            const Icon = icons[name];
            return { value: name, label: name, icon: <Icon size={16} />, count: categoryCounts[name] };
          })}
          selected={category === "All" ? null : category}
          onSelect={value => { setCategory(value ?? "All"); setLimit(pageSize); }}
          onDismiss={() => setIsFilterSheetOpen(false)}
        />
      )}
    </section>
  );
}
