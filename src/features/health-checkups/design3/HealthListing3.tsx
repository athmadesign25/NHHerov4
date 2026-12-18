"use client";

import ResultCardGrid from "@/components/ui/ResultCardGrid";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { Building2, Search, X, History, Heart, Droplets, Sparkles, UserRound, Activity } from "lucide-react";
import CatalogueSectionTitle from "../design15/CatalogueSectionTitle";
import catalogue from "../design15/CatalogueSectionTitle.module.css";
import HealthBrowseDirectory from "../design13/HealthBrowseDirectory";
import { healthDirectory, testInitial } from "../design13/healthDirectory";
import HealthCatalogueSearch from "./HealthCatalogueSearch";
import searchStyles from "@/components/ui/search-location/SearchToolbar.module.css";
import searchTheme from "@/components/ui/search-location/SearchTheme.module.css";
import chip from "@/components/ui/search-location/ControlChip.module.css";
import { ITEMS, type FacilityId, type HealthFacility, type HealthItem } from "../catalog";
import { isCityCatalogueDesign, isHealthCatalogueDesign, isUnitCatalogueDesign, type CityCatalogueDesign, type HealthCartLayout } from "../healthDesigns";
import { matchesHealthQuery } from "../healthDiscovery";
import { healthItemDetailHref } from "../healthDetailTypes";
import type { HealthCatalogueType } from "@/lib/healthCatalogueEntry";
import { citySearchGroups, type CatalogueGroup } from "../design12/citySearch";
import HealthIncludedTests from "../HealthIncludedTests";
import { HEALTH_CATEGORIES, healthCategories } from "../healthCardContent";
import HealthLocationPicker, { HealthCentreChooser } from "./HealthLocationPicker";
import HealthDiscoveryCard from "./HealthDiscoveryCard";
import useCatalogueReturnScroll from "./useCatalogueReturnScroll";
import HealthCatalogueHero from "../design8/HealthCatalogueHero";
import light from "../design8/HealthLightCatalogue.module.css";
import planStyles from "../design8/HealthVisitPlan.module.css";
import HealthLandingCard from "../design6/HealthLandingCard";
import HealthCatalogueTabs from "./HealthCatalogueTabs";
import HealthTypeToggle from "./HealthTypeToggle";
import styles from "./HealthListing3.module.css";
import HealthQuickFilters from "./HealthQuickFilters";
import HealthFocusRail4 from "../design4/HealthFocusRail4";
import { BookingFocusGlow } from "@/features/booking/shared/BookingFocusGlow";
import preview from "../design4/HealthListing4.module.css";
import compactStyles from "../design5/HealthListing5.module.css";

interface Props {
  cityScope?: { allItems: HealthItem[]; type?: HealthCatalogueType; onTypeChange: (type?: HealthCatalogueType, focus?: string) => void; label: string; status: string; onSelect: (city: string) => void; cardContext: (item: HealthItem) => { label: string; from: boolean } };
  catalogueTone?: "dark" | "light";
  variant?: "3" | "4" | "5" | "6" | "7" | "8" | "9" | "11" | CityCatalogueDesign;
  cartPreview?: HealthCartLayout;
  presenting?: boolean;
  memberControl?: ReactNode;
  cartControl?: ReactNode;
  catalogueHeading: { title: string; ref: Ref<HTMLHeadingElement> };
  renderHero?: (controls: ReactNode) => ReactNode;
  cities: readonly { value: string; label: string }[];
  facilities: readonly HealthFacility[];
  facility?: HealthFacility;
  initialCity?: string;
  facilityOpen: boolean;
  onOpenFacility: () => void;
  onCloseFacility: () => void;
  onFacility: (id: FacilityId) => void;
  catalog: HealthItem[];
  query: string;
  onQuery: (query: string) => void;
  tab: "package" | "test";
  onTab: (tab: "package" | "test") => void;
  category: string;
  onCategory: (category: string) => void;
  ids: string[];
  bookedIds?: readonly string[];
  includedIds: string[];
  onAdd: (item: HealthItem, source: HTMLElement) => void;
  onDetails: (item: HealthItem) => void;
}

/** Listing-only preview; selection, login, scheduling and payment stay shared. */
export default function HealthListing3(props: Props) {
  const { cities, facilities, facility, initialCity, facilityOpen, onOpenFacility, onCloseFacility, onFacility,
    catalog, query, onQuery, tab, onTab, category, onCategory, ids, includedIds,
    onAdd, onDetails, bookedIds = [], variant = "3" } = props;
  const sectioned = variant === "11" || isCityCatalogueDesign(variant);
  const byUnit = isUnitCatalogueDesign(variant);
  const packagesFirst = variant === "15";
  const scope = props.cityScope;
  const cityOnly = Boolean(scope) && !byUnit;
  const cityItems = scope?.allItems;
  const cityType = scope?.type;
  const directory = useMemo(() => byUnit && cityItems ? healthDirectory(cityItems) : undefined, [byUnit, cityItems]);
  const browsing = scope ? Boolean(initialCity) : Boolean(facility);
  const immersive = variant === "4";
  const plan = isHealthCatalogueDesign(variant);
  const landing = variant === "6" || variant === "7" || plan;
  const packageGrid = plan ? planStyles.grid : styles.cardGrid;
  const testGrid = plan ? planStyles.testGrid : landing ? compactStyles.testList : styles.cardGrid;
  const compact = variant === "5" || landing;
  const [testsItem, setTestsItem] = useState<HealthItem | null>(null);
  const [navVisible, setNavVisible] = useState(true);
  const results = useRef<HTMLDivElement>(null);
  useCatalogueReturnScroll(results, sectioned, cityOnly ? initialCity : facility?.id);
  const catalogueId = useId();
  const panelId = `${catalogueId}-results`;
  const searching = Boolean(query.trim());
  const categories = useMemo(() => HEALTH_CATEGORIES.filter(category => category.id !== "all" && catalog.some(item => (sectioned || item.kind === tab) && healthCategories(item).includes(category.id))), [catalog, tab, sectioned]);
  const hasHistory = catalog.some(item => (sectioned || item.kind === tab) && bookedIds.includes(item.id));
  const activeCategory = category === "booked" ? (hasHistory ? "booked" : "All") : categories.some(entry => entry.id === category) ? category : "All";
  const focused = useMemo(() => catalog.filter(item => activeCategory === "All" || (activeCategory === "booked"
    ? bookedIds.includes(item.id) : healthCategories(item).some(id => id === activeCategory))), [catalog, activeCategory, bookedIds]);
  const currentLetter = directory?.letters.find(letter => category === "letter:" + letter);
  const currentExample = directory?.tests.find(item => category === "item:" + item.id);
  const testFocus = cityType === "test" && !searching && (currentLetter || currentExample) ? category : "All";
  const cityGroups = useMemo(() => {
    if (!cityItems) return undefined;
    if (!directory || query.trim()) return citySearchGroups(focused, query, ITEMS);
    const tests = directory.tests.filter(item => {
      if (testFocus.startsWith("letter:")) return testInitial(item) === testFocus.slice(7);
      if (testFocus.startsWith("item:")) return item.id === testFocus.slice(5);
      return true;
    });
    const groups: CatalogueGroup[] = [];
    if (cityType !== "package" && tests.length) groups.push({ id: "lab-tests", kind: "test", label: currentLetter && testFocus !== "All" ? `Lab tests · ${currentLetter}` : "Lab tests", items: tests });
    if (cityType !== "test") {
      const packages = focused.filter(item => item.kind === "package");
      const label = directory.topics.find(topic => topic.id === activeCategory)?.label ?? "Health packages";
      const group: CatalogueGroup = { id: "health-packages", kind: "package", label, items: packages };
      if (packagesFirst) {
        const price = (item: HealthItem) => Number.isFinite(item.price) && item.price >= 0 ? item.price : Infinity;
        packages.sort((a, b) => price(a) - price(b));
        if (packages.length) groups.unshift(group);
      } else groups.push(group);
    }
    return groups;
  }, [cityType, cityItems, directory, focused, query, testFocus, currentLetter, activeCategory, packagesFirst]);
  const visible = cityGroups ? cityGroups.flatMap(group => group.items) : searching
    ? catalog.filter(item => matchesHealthQuery(item, query)) : focused.filter(item => sectioned || item.kind === tab);
  const sectionedSearch = sectioned && searching;
  const noSearchMatches = sectionedSearch && catalog.length > 0 && visible.length === 0;
  const resultKey = JSON.stringify([cityOnly ? initialCity : facility?.id, scope ? scope.type ?? "both" : tab, activeCategory, testFocus, query.trim()]);
  const scopedLabel = scope?.type === "package" ? "health packages" : scope?.type === "test" ? "lab tests" : undefined;
  const typeLabel = scopedLabel ?? (searching || sectioned ? "packages and tests" : tab === "package" ? "health packages" : "lab tests");

  useEffect(() => {
    const nav = document.querySelector<HTMLElement>("[data-site-nav]");
    if (!nav) return;
    const sync = () => setNavVisible(nav.dataset.navHidden !== "true");
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(nav, { attributes: true, attributeFilter: ["data-nav-hidden"] });
    return () => observer.disconnect();
  }, []);

  function browse(next: "package" | "test") {
    onQuery(""); onCategory("All"); onTab(next);
  }
  function renderItem(item: HealthItem, index: number, sharedVisit?: string) {
    const Card = landing ? HealthLandingCard : HealthDiscoveryCard;
    const centreAlreadyShown = packagesFirst && (item.facilityId === facility?.id || sharedVisit);
    return <Card key={item.id} design={variant} cityContext={centreAlreadyShown ? undefined : scope?.cardContext(item)} href={healthItemDetailHref(item, props.cartPreview ? variant : undefined, props.cartPreview, scope ? initialCity : undefined, scope?.type, props.presenting)} item={item} eager={index < 3} selected={ids.includes(item.id)} included={includedIds.includes(item.id)}
      onAdd={source => onAdd(item, source)} onDetails={() => onDetails(item)} onTests={() => setTestsItem(item)} previouslyBooked={bookedIds.includes(item.id)} />;
  }

  const focusChips = !searching && (categories.length > 0 || hasHistory) && <div className={`${styles.categories} ${compact ? compactStyles.categories : ""}`} role="group" aria-label="Filter by health focus">
    <button type="button" className={chip.chip} aria-pressed={activeCategory === "All"} onClick={() => onCategory("All")}>All</button>
    {hasHistory && <button type="button" className={chip.chip} aria-pressed={activeCategory === "booked"} onClick={() => onCategory("booked")}><History aria-hidden />Booked before</button>}
    {categories.map(value => {
      const Icon = value.id === "heart" ? Heart : value.id === "diabetes" || value.id === "kidney" ? Droplets : value.id === "vitamins" ? Sparkles : value.id === "general" || value.id === "thyroid" ? Activity : UserRound;
      return <button type="button" key={value.id} className={`${chip.chip} ${styles.category}`} data-tone={value.tone} aria-pressed={activeCategory === value.id} onClick={() => onCategory(activeCategory === value.id ? "All" : value.id)}><Icon aria-hidden />{value.label}</button>;
    })}
  </div>;

  const location = <HealthLocationPicker morphSteps={packagesFirst} cityOnly={cityOnly} showDistance={sectioned && !byUnit} appearance={sectioned ? "search" : plan ? "hero" : undefined} initialCity={initialCity} cities={cities} facilities={facilities}
    selectedFacility={facility} open={facilityOpen} onOpen={onOpenFacility} onClose={onCloseFacility} onSelect={scope?.onSelect ?? onFacility} />;
  const searchField = <HealthCatalogueSearch scopedLabel={scopedLabel} priceFrom={scope && (item => scope.cardContext(item).from)} cityLabel={cityOnly ? scope?.label : undefined} showRecentSearches={sectioned} locationControl={plan ? undefined : location} locationOpen={facilityOpen} catalog={catalog}
    searchGroups={cityGroups} query={query} onQuery={value => { onQuery(value); if (!scope || directory) onCategory("All"); }} onDetails={onDetails}
    onSubmit={() => results.current?.focus({ preventScroll: true })} />;
  const groups: CatalogueGroup[] = cityGroups ?? (["package", "test"] as const).map(kind => ({
    id: kind === "package" ? "health-packages" : "lab-tests", kind,
    label: kind === "package" ? "Health packages" : "Lab tests", items: visible.filter(item => item.kind === kind),
  }));
  function renderSection(group: CatalogueGroup) {
    const { id, items, label, kind } = group;
    if (!items.length) return null;
    const headingId = `${panelId}-${id}`;
    // A campus referral can have a different visit location from the centre in the search bar.
    const sharedVisit = packagesFirst && facility && items[0].facilityId !== facility.id
      && items.every(item => item.facilityId === items[0].facilityId) ? scope?.cardContext(items[0]).label : undefined;
    return <section key={id} id={sectioned ? id : undefined} aria-labelledby={headingId}
      aria-describedby={sharedVisit ? `${headingId}-visit` : undefined} className={packagesFirst ? catalogue.section : undefined}>
      {packagesFirst ? <CatalogueSectionTitle headingId={headingId} group={group} visitNote={sharedVisit} />
        : sectioned ? <h2 id={headingId} className={styles.sectionHeading} tabIndex={-1}>{label} <span>{items.length}</span></h2>
          : <h3 id={headingId} className={styles.groupHeading}>{label}</h3>}
      <ResultCardGrid revealOnView={sectioned} resultKey={resultKey} className={kind === "test" ? testGrid : packageGrid}>
        {items.map((item, index) => renderItem(item, index, sharedVisit))}
      </ResultCardGrid>
    </section>;
  }

  const typeToggle = !sectioned && <HealthTypeToggle compact={plan} value={tab} searching={searching} onChange={browse} />;

  const controls = <section className={`${searchStyles.searchBar} ${searchTheme.theme} ${styles.discoveryBar} ${immersive ? preview.toolbar : ""} ${compact ? compactStyles.toolbar : ""} ${!navVisible ? searchStyles.navHidden : ""}`} aria-label="Find health packages and tests">
      <div className={searchStyles.toolbarContent}>
        <div className={`${styles.catalogueHeader} ${immersive ? preview.catalogueHeader : ""} ${compact ? compactStyles.catalogueHeader : ""}`} data-toolbar-cart={Boolean(props.cartControl) || undefined}>
          <div className={`${styles.searchRow} ${immersive ? preview.searchGlass : ""}`}>
            {searchField}
            {immersive && <BookingFocusGlow />}
          </div>
          <div className={styles.catalogueActions}>
          {compact ? typeToggle : <HealthCatalogueTabs id={catalogueId} panelId={panelId} value={searching ? null : tab} onChange={browse} />}
          {props.memberControl}
          </div>
          {props.cartControl}
        </div>
        {!immersive && !compact && focusChips}
      </div>
    </section>;

  const resultCount = `${visible.length} ${tab === "package" ? (visible.length === 1 ? "package" : "packages") : (visible.length === 1 ? "test" : "tests")}`;
  const focusLabel = activeCategory === "booked" ? "Booked before" : categories.find(entry => entry.id === activeCategory)?.label;
  const focusProps = { id: `${catalogueId}-focus`, categories, active: activeCategory, hasHistory, onChange: onCategory };
  const visualFilters = (scope || !searching) && (categories.length > 0 || hasHistory) && (sectioned
    ? <HealthQuickFilters {...focusProps} />
    : <HealthFocusRail4 {...focusProps} presentation={tab} />);
  const resultList = <div ref={results} id={panelId} className={`${styles.results} ${immersive ? preview.results : ""}`} tabIndex={-1} role="region" aria-label="Health search results">
        {landing && !sectioned && !searching && visible.length > 0 && (variant === "8" ? <div className={light.resultCount}>
          <h2>{resultCount}{focusLabel && ` · ${focusLabel}`}</h2>
          {focusLabel && <button type="button" onClick={() => { onCategory("All"); results.current?.focus({ preventScroll: true }); }}>{tab === "package" ? "Show all packages" : "Show all tests"}</button>}
        </div> : <h2 className={compactStyles.resultsTitle}>{resultCount}{focusLabel && ` · ${focusLabel}`}</h2>)}
        {immersive && !searching && <div className={preview.resultsHeading}><h2>{tab === "package" ? "Health packages" : "Lab tests"}{activeCategory !== "All" ? ` · ${activeCategory === "booked" ? "Booked before" : categories.find(entry => entry.id === activeCategory)?.label}` : ""}</h2>{activeCategory !== "All" && <button type="button" className={styles.textAction} onClick={() => onCategory("All")}>Show all<X aria-hidden /></button>}</div>}
        {searching && (!sectioned || visible.length > 0) && <div className={styles.resultHeading}><h2>Results for “{query.trim()}”</h2>{!sectioned && <button type="button" className={styles.textAction} onClick={() => onQuery("")}>Clear search<X aria-hidden /></button>}</div>}
        <p className={styles.srOnly} role="status">{visible.length ? `${visible.length} ${typeLabel} available` : !catalog.length ? (cityOnly && scope ? scopedLabel ? `No ${scopedLabel} available in ${scope.label}` : "No listings in this city" : "Catalogue unavailable for this centre") : `No matching ${typeLabel}`}</p>
        {visible.length ? searching || sectioned ? <div className={styles.resultGroups}>{groups.map(renderSection)}</div> : <ResultCardGrid resultKey={resultKey} className={tab === "test" ? testGrid : packageGrid}>{visible.map((item, index) => renderItem(item, index))}</ResultCardGrid> : <section className={styles.empty}>
          <Search aria-hidden /><h2>{!catalog.length ? (cityOnly && scope ? scopedLabel ? `No ${scopedLabel} available in ${scope.label}` : "No listings in this city" : "Catalogue unavailable for this centre") : noSearchMatches ? `No matches for “${query.trim()}” ${cityOnly ? "in this city" : "at this centre"}` : searching || activeCategory !== "All" ? `No matching ${typeLabel}` : `No ${typeLabel} listed here`}</h2>
          <p>{!catalog.length ? (cityOnly && scope ? scopedLabel ? "Switch the type above or choose another city." : "Choose another city to explore available packages and tests." : "We can’t show packages and tests for this centre yet. Choose another centre to browse.") : noSearchMatches ? scopedLabel ? "Try another name or abbreviation." : "Try another test or package name." : searching ? "Try a different name, or clear your search." : activeCategory !== "All" ? "Try another health focus or view all results." : "Try another centre or explore the other services."}</p>
          <div>{catalog.length > 0 && !sectionedSearch && (activeCategory !== "All" ? <button type="button" className={styles.textAction} onClick={() => onCategory("All")}>Clear health focus</button> : searching ? <button type="button" className={styles.textAction} onClick={() => onQuery("")}>Clear search</button> : <button type="button" className={styles.textAction} onClick={() => browse(tab === "package" ? "test" : "package")}>{tab === "package" ? "Browse lab tests" : "Browse health packages"}</button>)}
          <button type="button" className={styles.textAction} onClick={onOpenFacility}>{cityOnly ? "Change city" : "Change centre"}</button></div>
        </section>}
      </div>;

  const centreChooser = scope ? <section className={styles.chooseCentre}><div className={styles.centreIntro}><p role="status">{scope.status || "Explore health packages and lab tests near you."}</p></div><HealthCentreChooser cityOnly={cityOnly} cities={cities} facilities={facilities} onSelect={scope.onSelect} /></section> : <section className={`${styles.chooseCentre} ${immersive ? preview.chooseCentre : ""}`}>
      <div className={styles.centreIntro}>
        <span className={styles.centreMark}><Building2 aria-hidden /></span>
        <div className={styles.centreHeading}><h2>{variant === "8" ? "Choose a centre" : "Where would you like to visit?"}</h2>{!plan && props.memberControl}</div>
        <p>{variant === "8" ? "See which packages and lab tests are available there and what they cost." : "Choose a centre to see available packages, tests and prices."}</p>
      </div>
      <HealthCentreChooser key={initialCity ?? "all-cities"} cities={cities} facilities={facilities} initialCity={initialCity} onSelect={onFacility} />
    </section>;

  const includedTests = testsItem && <HealthIncludedTests item={testsItem} onClose={() => setTestsItem(null)}
    onDetails={() => { setTestsItem(null); onDetails(testsItem); }} />;
  if (plan) return <>
    {includedTests}
    <HealthCatalogueHero sectioned={sectioned} blendRail={variant === "8" || sectioned} tone={props.catalogueTone} title={props.catalogueHeading.title} headingRef={props.catalogueHeading.ref}
      tests={!sectioned && tab === "test"} navVisible={navVisible}
      location={browsing && location} search={browsing && searchField} toggle={browsing && typeToggle}
      filters={directory && scope && browsing ? (variant === "13" || (scope.type && !searching && catalog.length > 0)) && <HealthBrowseDirectory showPaths={variant === "13"} directory={directory} type={scope.type} focus={scope.type === "test" ? testFocus : activeCategory}
        resultsId={panelId} searching={searching} onBrowse={scope.onTypeChange} /> : scope && browsing ? <>
        <HealthTypeToggle catalogue compact value={scope.type} searching={false} onChange={type => scope.onTypeChange(type === scope.type ? undefined : type)} />
        {visualFilters}
      </> : variant === "8" || sectioned ? visualFilters : focusChips} cart={browsing && props.cartControl}>
      {browsing ? resultList : centreChooser}
    </HealthCatalogueHero>
  </>;

  return <>
    {includedTests}
    {!facility && immersive && props.renderHero?.(null)}
    {!facility ? centreChooser : <>
    {immersive && props.renderHero ? props.renderHero(controls) : controls}
      {compact && focusChips}
      {immersive && !searching && (categories.length > 0 || hasHistory) && <HealthFocusRail4 id={`${catalogueId}-focus`} categories={categories} active={activeCategory} hasHistory={hasHistory} onChange={onCategory} />}
      {resultList}
    </>}
  </>;
}
