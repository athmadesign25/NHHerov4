"use client";

import controls from "@/components/ui/ListingControls.module.css";

import LibraryFilterSheet from "@/components/ui/LibraryFilterSheet";

import { useState } from "react";
import FacilitySpecialityCard from "./FacilitySpecialityCard";
import useFacilityOrganFilter from "@/components/facility/useFacilityOrganFilter";
import LibraryDiscoveryDock from "@/components/ui/LibraryDiscoveryDock";
import type { BreadcrumbSiblingPage } from "@/components/ui/StickyBreadcrumbBar";
import { DEFAULT_ORGAN_FILTER_OPTIONS } from "@/components/ui/OrganSystemChipsCarousel";
import { LIBRARY_WHITE_PAGE_VARS } from "@/lib/useHeroShrink";
import { organs } from "@/app/hospitals-clinics/organPatterns";
import type { ServiceCard } from "./serviceDirectory";
import FacilityHeading from "./FacilityHeading";
import styles from "./FacilityProfile.module.css";

interface FacilityServicesProps {
  cards: ServiceCard[];
  unitName?: string;
  siblingPages?: BreadcrumbSiblingPage[];
}

export default function FacilityServices({
  cards,
  unitName = "Services we offer",
  siblingPages,
}: FacilityServicesProps) {
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState<string | null>(null);
  const { showOrganFilters, organ, setOrgan } = useFacilityOrganFilter();
  const [limit, setLimit] = useState(6);
  const [pickerOpen, setPickerOpen] = useState(false);
  const options = DEFAULT_ORGAN_FILTER_OPTIONS.filter(option => cards.some(card => organs[option.value]?.test(card.title)));
  const terms = query.toLowerCase().trim().split(/\s+/);
  const matches = cards.filter(card => (!organ || organs[organ]?.test(card.title))
    && terms.every(term => card.title.toLowerCase().includes(term)));
  const letters = new Set(matches.map(card => card.title[0].toUpperCase()));
  const results = matches.filter(card => !letter || card.title[0].toUpperCase() === letter);

  function selectLetter(value: string | null) { setLetter(value); setLimit(6); }
  function selectOrgan(value: string | null) { setOrgan(value); selectLetter(null); }
  function reset() { setQuery(""); selectOrgan(null); }

  return <section id="services" className={styles.section} style={LIBRARY_WHITE_PAGE_VARS}>
    <FacilityHeading centered>Services we offer</FacilityHeading>
    <LibraryDiscoveryDock id="facility-services-directory" currentTitle={unitName}
      parentLabel="Hospitals & Clinics" parentHref="/hospitals-clinics"
      siblingPages={siblingPages} breadcrumbStartId="facility-breadcrumb-start" stickyElevated
      searchPlaceholder="Search specialities" searchAriaLabel="Search specialities" searchQuery={query}
      onSearchChange={value => { setQuery(value); selectLetter(null); }} gradId="facility-services-search"
      showOrgans={showOrganFilters && options.length > 0} organOptions={options} selectedOrgan={organ}
      onToggleOrgan={value => selectOrgan(value === organ ? null : value)} onClearOrgan={() => selectOrgan(null)}
      onOpenMobileFilters={() => setPickerOpen(true)}
      availableLetters={cards.length > 2 ? letters : undefined} selectedLetter={letter} onSelectLetter={selectLetter}
      headingText="Specialities" centeredHeading resultCount={results.length} onResetAll={reset}>
      <div className={styles.container}>
        {results.length > 0 ? (
          <div className={styles.specialitiesGrid} data-count={Math.min(Math.min(results.length, limit), 3)}>
            {results.slice(0, limit).map(card => <FacilitySpecialityCard key={card.title} card={card} />)}
          </div>
        ) : (
          <div className={styles.emptyState} role="status">
            <p>No matching specialities found. Try another search or clear your filters.</p>
            <button type="button" className={controls.secondary} onClick={reset}>Reset filters</button>
          </div>
        )}
        {results.length > limit && <button className={controls.more} onClick={() => setLimit(limit + 6)}>Show more specialities</button>}
      </div>
    </LibraryDiscoveryDock>
    {pickerOpen && <LibraryFilterSheet title="Filter by organ system" allLabel="All organ systems"
      options={options} selected={organ} onSelect={selectOrgan} onDismiss={() => setPickerOpen(false)} />}
  </section>;
}
