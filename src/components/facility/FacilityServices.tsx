"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import useFacilityOrganFilter from "@/components/facility/useFacilityOrganFilter";
import LibraryDiscoveryDock from "@/features/hospital-directory/components/ui/LibraryDiscoveryDock";
import { DEFAULT_ORGAN_FILTER_OPTIONS } from "@/features/hospital-directory/components/ui/OrganSystemChipsCarousel";
import { LIBRARY_WHITE_PAGE_VARS } from "@/features/hospital-directory/lib/useHeroShrink";
import { organs } from "@/app/hospitals-clinics/organPatterns";
import type { ServiceCard } from "./serviceDirectory";
import FacilityHeading from "./FacilityHeading";
import styles from "./FacilityProfile.module.css";
import cardStyles from "@/app/specialities/page.module.css";

export default function FacilityServices({ cards }: { cards: ServiceCard[] }) {
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState<string | null>(null);
  const { showOrganFilters, organ, setOrgan } = useFacilityOrganFilter();
  const [limit, setLimit] = useState(6);
  const picker = useRef<HTMLDialogElement>(null);
  const options = DEFAULT_ORGAN_FILTER_OPTIONS.filter(option => cards.some(card => organs[option.value]?.test(card.title)));
  const terms = query.toLowerCase().trim().split(/\s+/);
  const matches = cards.filter(card => (!organ || organs[organ]?.test(card.title))
    && terms.every(term => card.title.toLowerCase().includes(term)));
  const letters = new Set(matches.map(card => card.title[0].toUpperCase()));
  const results = matches.filter(card => !letter || card.title[0].toUpperCase() === letter);

  function selectLetter(value: string | null) { setLetter(value); setLimit(6); }
  function selectOrgan(value: string | null) { setOrgan(value); selectLetter(null); }
  function reset() { setQuery(""); selectOrgan(null); }

  return <section id="services" className={`${styles.section} ${styles.services}`} style={LIBRARY_WHITE_PAGE_VARS}>
    <FacilityHeading centered description="Explore the clinical specialities and services available here.">Services we offer</FacilityHeading>
    <LibraryDiscoveryDock id="facility-services-directory" currentTitle="Services we offer"
      parentLabel="Hospitals & Clinics" parentHref="/hospitals-clinics" showBreadcrumbSwitcher={false}
      searchPlaceholder="Search medical specialties..." searchAriaLabel="Search medical specialties" searchQuery={query}
      onSearchChange={value => { setQuery(value); selectLetter(null); }} gradId="facility-services-search"
      showOrgans={showOrganFilters && options.length > 0} organOptions={options} selectedOrgan={organ}
      onToggleOrgan={value => selectOrgan(value === organ ? null : value)} onClearOrgan={() => selectOrgan(null)}
      onOpenMobileFilters={() => picker.current?.showModal()}
      availableLetters={letters} selectedLetter={letter} onSelectLetter={selectLetter}
      headingText="Specialities" resultCount={results.length} onResetAll={reset}>
      <div className={styles.servicesInner}>
        <div className={`${cardStyles.cardsGrid} ${styles.servicesGrid}`}>{results.slice(0, limit).map(card => <Link key={card.title} href={card.href} aria-label={card.title} className={cardStyles.specialityCard}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt={card.title} loading="lazy" src={card.image} className={cardStyles.cardImage} />
          <div className={cardStyles.cardOverlay} />
          <div className={cardStyles.cardTextWrap}>
            <div className={cardStyles.specialityNameRow}><span className={cardStyles.specialityName}>{card.title}</span></div>
            <span className={cardStyles.cardAction}>{card.actionLabel}<span className={cardStyles.actionUnderline} aria-hidden="true" /></span>
          </div>
        </Link>)}</div>
        {!results.length && <p role="status">No matching specialities. Try another search or reset the filters.</p>}
        {results.length > limit && <button className={styles.loadMore} onClick={() => setLimit(limit + 6)}>Show more specialities</button>}
      </div>
    </LibraryDiscoveryDock>
    {showOrganFilters && <dialog ref={picker} data-lenis-prevent className={styles.organSheet} aria-labelledby="organ-sheet-title">
      <header><h3 id="organ-sheet-title">Filter by organ system</h3><button className={styles.close} onClick={() => picker.current?.close()} aria-label="Close organ filters"><X /></button></header>
      <div className={styles.organOptions}>{[{ value: "", label: "All organs" }, ...options].map(option =>
        <button key={option.value} aria-pressed={(organ ?? "") === option.value} onClick={() => { selectOrgan(option.value || null); picker.current?.close(); }}>{option.label}</button>
      )}</div>
    </dialog>}
  </section>;
}
