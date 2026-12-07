"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, ChevronDown, Clock, Filter, GraduationCap, MapPin, Search, Users, X } from "lucide-react";
import ListingHeroSection from "@/components/ui/ListingHeroSection";
import SearchDialog from "@/app/search/designs/d3/SearchDialog";
import chip from "@/app/search/doctors/DoctorControlChip.module.css";
import doctor from "@/app/search/doctors/DoctorFilters.module.css";
import drawer from "@/app/search/designs/d21/Design21Filters.module.css";
import searchStyle from "@/app/search/designs/d21/FilterSearch.module.css";
import results from "@/app/search/designs/d3/Design3SearchResults.module.css";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import RewriteHeadingText from "@/components/ui/RewriteHeadingText";
import MedicalServicesCarousel from "./MedicalServicesCarousel";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import {
  ACADEMIC_LEVELS,
  ACADEMIC_PROGRAMS,
  type AcademicLocation,
} from "@/data/academicsData";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import careers from "../careers/Careers.module.css";
import styles from "./Academics.module.css";

type FilterKey = "level" | "location";
type ProgrammeFilters = Record<FilterKey, string[]>;

const emptyFilters: ProgrammeFilters = { level: [], location: [] };
const locationOptions: [AcademicLocation, string][] = [
  ["Bengaluru", "Bengaluru"],
  ["Kolkata", "Kolkata"],
  ["Jaipur", "Jaipur"],
  ["Delhi NCR", "Delhi NCR"],
  ["Ahmedabad", "Ahmedabad"],
];

export default function AcademicsPage() {
  const { pageMotionStyle, progress } = useLibraryHeroBlendShrink();
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<ProgrammeFilters>(emptyFilters);
  const [draft, setDraft] = useState<ProgrammeFilters | null>(null);
  const [optionSearch, setOptionSearch] = useState("");
  const [openGroup, setOpenGroup] = useState<FilterKey | null>("location");

  const groups: { key: FilterKey; title: string; all: string; label: string; options: [string, string][] }[] = [
    {
      key: "location",
      title: "Location",
      all: "Location",
      label: "Filter by city",
      options: locationOptions,
    },
    {
      key: "level",
      title: "Programme category",
      all: "All Programmes",
      label: "Filter by programme category",
      options: ACADEMIC_LEVELS.map((academicLevel) => [academicLevel, academicLevel]),
    },
  ];
  const filterCount = Object.values(filters).reduce((count, values) => count + values.length, 0);

  function matchingPrograms(activeFilters: ProgrammeFilters) {
    const query = searchQuery.trim().toLowerCase();
    return ACADEMIC_PROGRAMS.filter((program) => {
      const matchesQuery = !query || [
        program.title,
        program.level,
        program.summary,
        program.audience,
        ...program.locations,
      ].some((value) => value.toLowerCase().includes(query));
      const matchesLevel = !activeFilters.level.length || activeFilters.level.includes(program.level);
      const matchesLocation = !activeFilters.location.length ||
        program.locations.some((programLocation) => activeFilters.location.includes(programLocation));
      return matchesQuery && matchesLevel && matchesLocation;
    });
  }

  const programs = matchingPrograms(filters);
  const draftCount = draft ? matchingPrograms(draft).length : 0;
  const filterOptionQuery = optionSearch.trim().toLowerCase();
  const visibleGroups = groups.map((group) => ({
    ...group,
    options: group.options.filter(([, label]) =>
      group.title.toLowerCase().includes(filterOptionQuery) || label.toLowerCase().includes(filterOptionQuery)),
  })).filter((group) => group.options.length);
  const resultsHeadingText = useMemo(() => {
    const base = filters.level.length === 1 ? `${filters.level[0]} Programmes` : "All Programmes";
    return filters.location.length ? `${base} in ${filters.location.join(", ")}` : base;
  }, [filters]);

  return (
    <motion.div className={styles.page} data-design="d20" data-nav-theme="light" style={pageMotionStyle}>
      <ListingHeroSection
        id="academics"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Academics" }]}
        title="Academics"
        subtext="Learn where complex care is practised every day. Our teaching hospitals train the next generation of doctors, nurses and allied health professionals through structured, hands-on programmes."
        backgroundImage="/images/heroes/academics-teaching.webp"
        mobileBackgroundImage="/images/heroes/academics-teaching-mobile.webp"
        imageAlt="A medical educator teaching a resident using an anatomical heart model"
        rightFocal
        fullFoldBelowId="medical-services"
      />

      {/* ── Medical Services: hospital carousel ── */}
      <section className={`${careers.section} ${styles.dynSection}`} id="medical-services" aria-labelledby="medical-services-heading">
        <div className={careers.container}>
          <div className={`${careers.resultsHeaderRow} ${styles.dynHeader}`}>
            <h2 id="medical-services-heading" className={careers.dynamicResultsTitle}>
              <RewriteHeadingText text="Medical Services" />
            </h2>
          </div>
        </div>
        <MedicalServicesCarousel progress={progress} />
      </section>

      {/* ── Programmes ── */}
      <section className={`${careers.section} ${careers.sectionLight}`} id="programs" aria-labelledby="programs-heading">
        <div className={careers.container}>
          <div className={`${careers.sectionHeader} ${styles.programmesHeader}`}>
            <h2 id="programs-heading" className={careers.sectionTitle}>
              <TextSweepEffect words={["Our Programmes"]} sweepMs={1400} finalColor="var(--color-text)" />
            </h2>
            <p className={careers.sectionSubtitle}>
              From postgraduate residency to nursing and allied health, find the pathway that fits your stage of training.
            </p>
          </div>

          <div className={styles.academicsControlBar} role="group" aria-label="Search and filter programmes">
            <div className={careers.searchBoxWrap}>
              <div className={careers.animatedBorderOutline} aria-hidden="true" />
              <div className={careers.searchBox}>
                <svg width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }} aria-hidden="true">
                  <defs>
                    <linearGradient id="nhSearchPillGradAcademics" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" style={{ stopColor: "var(--cyan-bright)" }} />
                      <stop offset="50%" style={{ stopColor: "var(--violet-600)" }} />
                      <stop offset="100%" style={{ stopColor: "var(--red-emergency)" }} />
                    </linearGradient>
                  </defs>
                </svg>
                <Search
                  size={18}
                  className={careers.searchIcon}
                  aria-hidden="true"
                  style={{ stroke: "url(#nhSearchPillGradAcademics)" }}
                />
                <input
                  type="text"
                  placeholder="Search by programme, category, or keyword..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className={careers.searchInput}
                  aria-label="Search academic programmes"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className={careers.clearSearchBtn}
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear programme search"
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
            {groups.map((group) => (
              <select
                key={group.key}
                className={`${careers.filterSelect} ${styles.locationSelect}`}
                aria-label={group.label}
                value={filters[group.key].length > 1 ? "multiple" : filters[group.key][0] || "all"}
                onChange={(event) => setFilters({
                  ...filters,
                  [group.key]: event.target.value === "all" ? [] : [event.target.value],
                })}
              >
                <option value="all">{group.all}</option>
                {filters[group.key].length > 1 && (
                  <option value="multiple" disabled>{group.title} ({filters[group.key].length})</option>
                )}
                {group.options.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            ))}
            <button
              type="button"
              className={`${chip.chip} ${careers.mobileFilters} ${styles.mobileFilters}`}
              aria-label={filterCount ? `Filters, ${filterCount} applied` : "Filters"}
              aria-haspopup="dialog"
              onClick={() => {
                setDraft(filters);
                setOptionSearch("");
                setOpenGroup("location");
              }}
            >
              <Filter size={16} aria-hidden="true" />
              <span>Filters</span>
              {filterCount > 0 && <span>{filterCount}</span>}
            </button>
            {draft && (
              <SearchDialog
                title="Filters"
                mobileOnly
                doctorPreview
                onClose={() => setDraft(null)}
                headerAction={Object.values(draft).some((values) => values.length > 0) && (
                  <button
                    type="button"
                    className={drawer.drawerClear}
                    aria-label="Clear all filters"
                    onClick={() => {
                      setDraft(emptyFilters);
                      setOptionSearch("");
                    }}
                  >
                    Clear all
                  </button>
                )}
                footer={(
                  <button
                    type="button"
                    className={results.primaryButton}
                    disabled={!draftCount}
                    onClick={() => {
                      setFilters(draft);
                      setDraft(null);
                    }}
                  >
                    Show {draftCount} {draftCount === 1 ? "programme" : "programmes"}
                  </button>
                )}
              >
                <div className={drawer.scrollSearch}>
                  <label className={searchStyle.search} data-filter-search>
                    <Search size={16} aria-hidden="true" />
                    <input
                      type="search"
                      aria-label="Search filter options"
                      placeholder="Search filter options"
                      value={optionSearch}
                      onChange={(event) => setOptionSearch(event.target.value)}
                    />
                  </label>
                </div>
                <div className={doctor.filters}>
                  {!visibleGroups.length && (
                    <p className={doctor.hint} role="status">No matching filter options.</p>
                  )}
                  {visibleGroups.map((group) => {
                    const expanded = Boolean(filterOptionQuery) || openGroup === group.key;
                    const Icon = group.key === "location" ? MapPin : GraduationCap;
                    const selected = draft[group.key];
                    return (
                      <section key={group.key} className={doctor.group} data-expanded={expanded}>
                        <div className={doctor.groupHeader}>
                          <h3 className={doctor.groupHeading}>
                            <button
                              type="button"
                              className={`${doctor.groupToggle} ${doctor.unclutteredToggle}`}
                              aria-expanded={expanded}
                              onClick={() => {
                                if (!filterOptionQuery) setOpenGroup(expanded ? null : group.key);
                              }}
                            >
                              <Icon size={17} className={doctor.groupIcon} aria-hidden="true" />
                              <span className={doctor.groupLabel}>{group.title}</span>
                              {selected.length > 0 && <span className={doctor.count}>{selected.length}</span>}
                              <ChevronDown size={16} className={doctor.chevron} aria-hidden="true" />
                            </button>
                          </h3>
                        </div>
                        {expanded && (
                          <div className={doctor.panel}>
                            <fieldset className={doctor.options}>
                              <legend className={doctor.srOnly}>{group.title}</legend>
                              {group.options.map(([value, label]) => (
                                <label key={value} className={doctor.option}>
                                  <span className={doctor.checkControl}>
                                    <input
                                      type="checkbox"
                                      checked={selected.includes(value)}
                                      onChange={(event) => setDraft({
                                        ...draft,
                                        [group.key]: event.target.checked
                                          ? [...selected, value]
                                          : selected.filter((item) => item !== value),
                                      })}
                                    />
                                    <Check size={14} className={doctor.checkIcon} aria-hidden="true" />
                                  </span>
                                  <span className={doctor.optionLabel}>{label}</span>
                                </label>
                              ))}
                            </fieldset>
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
              </SearchDialog>
            )}
          </div>

          <div className={careers.resultsHeaderRow}>
            <h2 className={careers.dynamicResultsTitle}>
              <RewriteHeadingText text={resultsHeadingText} />{" "}
              <span className={careers.dynamicResultsCount} aria-live="polite">({programs.length})</span>
            </h2>
          </div>

          <ul className={styles.programList}>
            {programs.map((p) => (
              <li key={p.id} className={styles.programCard}>
                <div className={styles.programHead}>
                  <span className={styles.levelBadge} data-level={p.level}>{p.level}</span>
                  <h3 className={styles.programTitle}>{p.title}</h3>
                </div>
                <p className={styles.programSummary}>{p.summary}</p>
                <div className={styles.programMeta}>
                  <span><Clock aria-hidden="true" />{p.duration}</span>
                  <span><Users aria-hidden="true" />{p.audience}</span>
                </div>
                <Link href="/contact-us" className={styles.programLink}>
                  View details <ArrowRight aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <BlogCtaBanner
        bg="white"
        title="Build Your Career in Clinical Excellence"
        subtitle="Talk to our academics team about eligibility, intake and how to apply."
        primaryBtn={{ href: "/contact-us", text: "Contact Academics" }}
        secondaryBtn={{ href: "/careers", text: "Explore Careers" }}
      />

      <ClinicalFloatingSideActions />
    </motion.div>
  );
}
