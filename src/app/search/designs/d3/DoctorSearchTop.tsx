"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion, useReducedMotion, type MotionStyle } from "framer-motion";
import DiscoveryReviewHero from "../d21/DiscoveryReviewHero";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { Funnel } from "lucide-react";
import { NH_CITIES } from "@/lib/searchService";
import type { ConsultationMode } from "@/features/search/doctorListing";
import { requestDoctorCity } from "@/features/search/doctorLocation";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import SearchLocationUnit from "@/components/ui/search-location/SearchLocationUnit";
import DiscoverySearchIcon from "@/components/ui/search-location/DiscoverySearchIcon";
import SearchCityPicker from "@/components/ui/search-location/SearchCityPicker";
import ui from "@/components/ui/search-location/SearchTheme.module.css";
import DoctorSearchHint from "./DoctorSearchHint";
import styles from "@/components/ui/search-location/SearchToolbar.module.css";
import listing from "./DoctorSearchTop.module.css";
import glass from "../d21/DiscoveryGlass.module.css";
import discoveryDock from "@/components/ui/LibraryDiscoveryDock.module.css";

interface Props {
  allConsultationTypes?: boolean;
  reviewDiscovery?: boolean;
  compactHeading?: boolean;
  heroMotionStyle?: MotionStyle;
  query: string; location: string; total: number; mode: ConsultationMode;
  heading: string; summary: string; locationFirst?: boolean;
  compactMobile?: boolean; hideTotal?: boolean;
  loading: boolean; error: boolean; filterCount: number; children: ReactNode;
  onQuery: (query: string) => void; onLocation: (location: string) => void;
  onShowResults: () => void;
  onOpenFilters: () => void;
}

export default function DoctorSearchTop({ query, location, total, mode, allConsultationTypes = false, reviewDiscovery = false, compactHeading = false, heroMotionStyle, heading, summary, locationFirst = false, compactMobile = false, hideTotal = false, loading, error, filterCount, children, onQuery, onLocation, onOpenFilters, onShowResults }: Props) {
  const reducedMotion = Boolean(useReducedMotion());
  const headerSurface = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLElement>(null);
  const [navVisible, setNavVisible] = useState(true);
  const [detectingLocation, setDetectingLocation] = useState<string | null>(null);
  const [locationFeedback, setLocationFeedback] = useState(false);
  const [locationStatus, setLocationStatus] = useState("");
  const locationOffered = useRef(false);
  const automaticRequest = useRef(0);
  const locationChange = useRef(onLocation);
  useLayoutEffect(() => {
    const surface = headerSurface.current;
    const heading = intro.current;
    if (!surface || !heading) return;
    // Let the intro scroll away naturally while the same surface keeps search
    // and filters sticky. Re-measure only when content or viewport size changes.
    const measure = () => surface.style.setProperty("--listing-intro-height", `${heading.offsetHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(heading);
    return () => { observer.disconnect(); surface.style.removeProperty("--listing-intro-height"); };
  }, [reviewDiscovery]);
  useEffect(() => { locationChange.current = onLocation; }, [onLocation]);
  const rememberLocationOffer = () => {
    locationOffered.current = true;
    // Store only that we requested permission, never coordinates or a city.
    try { sessionStorage.setItem("nh:d3:location-requested", "1"); } catch { /* Storage may be unavailable. */ }
  };
  const detectLocation = async () => {
    const request = ++automaticRequest.current;
    const sourceLocation = window.location.search;
    const sameCity = () => {
      const before = new URLSearchParams(sourceLocation);
      const after = new URLSearchParams(window.location.search);
      return ["location", "city", "cityId"].every((key) => before.get(key) === after.get(key));
    };
    setDetectingLocation(location);
    setLocationFeedback(false);
    setLocationStatus("Finding your location…");
    const result = await requestDoctorCity(() => request === automaticRequest.current && sameCity());
    if (request !== automaticRequest.current) return;
    setDetectingLocation(null);
    if (!sameCity()) { setLocationStatus(""); return; }
    setLocationFeedback(Boolean(result.error));
    if (result.city !== undefined) {
      setLocationStatus(`Showing doctors near ${result.city}.`);
      locationChange.current(result.city);
    } else setLocationStatus(result.error);
  };
  useEffect(() => () => { automaticRequest.current += 1; }, []);
  useEffect(() => {
    if (locationFirst) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      if (locationOffered.current) return;
      const params = new URLSearchParams(window.location.search);
      let seen = false;
      try { seen = sessionStorage.getItem("nh:d3:location-requested") === "1"; } catch { /* Use the in-memory guard. */ }
      if (seen || location !== "All" || ["location", "city", "cityId"].some((key) => params.has(key))) {
        rememberLocationOffer();
        return;
      }
      rememberLocationOffer();
      const request = ++automaticRequest.current;
      const current = () => !cancelled && request === automaticRequest.current;
      // Native browser permission on entry; automatic failures stay unobtrusive.
      const result = await requestDoctorCity(current);
      if (!current()) return;
      if (result.city !== undefined) {
        setLocationStatus(`Showing doctors in nearby ${result.city}. You can change the city in Search location.`);
        locationChange.current(result.city);
      } else setLocationStatus(result.error);
    }, 0);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [location, locationFirst]);
  useLayoutEffect(() => {
    // Follow the navbar's actual state, including an open navigation menu.
    // Independent direction/dead-zone tracking can disagree after restoration.
    const nav = document.querySelector<HTMLElement>("[data-site-nav]");
    if (!nav) return;
    const page = headerSurface.current?.closest<HTMLElement>("[data-design]");
    const measure = () => {
      if (page && nav.offsetHeight) page.style.setProperty("--d3-nav-height", `${nav.offsetHeight}px`);
    };
    const sync = () => setNavVisible(nav.dataset.navHidden !== "true");
    sync();
    measure();
    const sizeObserver = new ResizeObserver(measure);
    sizeObserver.observe(nav);
    const observer = new MutationObserver(sync);
    observer.observe(nav, { attributes: true, attributeFilter: ["data-nav-hidden"] });
    return () => { observer.disconnect(); sizeObserver.disconnect(); page?.style.removeProperty("--d3-nav-height"); };
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const heading = document.getElementById(reviewDiscovery ? "d21-result-count" : "d3-results-title");
    heading?.focus({ preventScroll: true });
    onShowResults();
  };

  const handleLocationChange = (value: string) => {
      automaticRequest.current += 1;
      setDetectingLocation(null);
      setLocationFeedback(false);
      setLocationStatus("");
      rememberLocationOffer();
      if (value === "__device") void detectLocation();
      else onLocation(value);
  };

  const locationSelect = (className: string) => <SearchCityPicker
    className={`${styles.location} ${className}`} cities={NH_CITIES} value={location}
    panelClassName={ui.theme}
    busy={detectingLocation === location} showDeviceLocation={compactMobile || !locationFirst}
    describedBy="d3-location-status d3-refinement-help" onChange={handleLocationChange} />;
  const filterButton = <button type="button" className={`${styles.filterButton} ${compactMobile ? listing.mobileFilterButton : ""}`} data-active={filterCount > 0 || undefined} onClick={onOpenFilters} aria-haspopup="dialog"
    aria-label={`Filters${filterCount ? `, ${filterCount} active` : ""}`} title="Filters">
    <Funnel size={compactMobile ? 20 : 16} aria-hidden /><span className={styles.filterLabel}>Filters</span>{filterCount > 0 && <span className={styles.filterCount} aria-hidden>{filterCount}</span>}
  </button>;

  return <>
    {reviewDiscovery ? <DiscoveryReviewHero heading={heading} heroMotionStyle={heroMotionStyle} /> : <div className={`${styles.navGap} ${listing.navGap}`} aria-hidden />}
    <motion.div ref={headerSurface} className={`${styles.searchBar} ${listing.headerSurface} ${!navVisible ? styles.navHidden : ""} ${reviewDiscovery ? `${listing.reviewToolbar} ${glass.glass}` : listing.withIntro}`} data-d3-search-bar data-d3-ui data-fab-guard>
    {!reviewDiscovery && <header ref={intro} className={`${styles.container} ${styles.titleRow} ${listing.header} ${compactHeading ? listing.compactHeading : ""}`}>
      {compactHeading && <Breadcrumbs theme="light" placement="page-heading"
        items={[{ label: "Home", href: "/" }, { label: "Book an appointment" }]} />}
      <div className={styles.title}>
        <h1 id="d3-results-title" tabIndex={-1}>{heading}</h1>
        {/* Keep the heading readable and focusable beneath the decorative brand wipe. */}
        {/* CSS hides the sweep for reduced motion without changing hydration markup. */}
        <div className={styles.titleSweep} aria-hidden="true">
          <TextSweepEffect key={heading} words={[heading]} sweepMs={1200}
            // Design 16 replays on each heading change, independently of viewport entry.
            active={locationFirst ? !reducedMotion : undefined}
            sweepColor="var(--d3-ui-accent, var(--color-primary))" finalColor="var(--color-text)" />
        </div>
      </div>
      <div className={`${styles.summary} ${hideTotal ? styles.srOnly : ""}`}>
        <p role="status" aria-live="polite" aria-atomic="true">
          {loading ? "Searching…" : error ? "Results unavailable" : hideTotal ? "Doctor results updated" : <><strong>{total}</strong> {total === 1 ? "doctor" : "doctors"}</>}
          <span className={styles.srOnly}>{query.trim() ? ` matching ${query.trim()}` : ""}, {location === "All" ? "all locations" : location}, {allConsultationTypes ? "all consultation types" : mode === "hospital" ? "hospital visits" : "video consultations"}</span>
        </p>
      </div>
      <p className={styles.pageSummary}>{summary}</p>
      {!locationFirst && locationSelect(styles.mobileLocation)}
    </header>}
      <div className={`${styles.container} ${styles.toolbarContent} ${listing.filterToolbar}`}>
        <div className={`${styles.searchRow} ${locationFirst ? styles.locationFirst : ""} ${compactMobile ? styles.compactMobile : ""}`}>
          <SearchLocationUnit id="d3-search" query={query} onQuery={onQuery} onSubmit={submit}
            className={reviewDiscovery && locationFirst ? listing.searchOutlineSurface : undefined}
            leadingSearchIcon={reviewDiscovery ? <DiscoverySearchIcon /> : undefined}
            searchLabel="Find a doctor" inputLabel="Search doctors by name, speciality or hospital"
            locationControl={locationFirst ? locationSelect(styles.leadingLocation) : undefined}
            hint={paused => <DoctorSearchHint active={!query} paused={paused} />}>
            {reviewDiscovery && locationFirst && <span aria-hidden="true" className={`${discoveryDock.animatedBorderOutline} ${listing.searchOutline}`} />}
          </SearchLocationUnit>
          {!locationFirst && locationSelect(styles.desktopLocation)}
          {filterButton}
        </div>
        <p id="d3-location-status" className={locationFeedback ? styles.locationFeedback : styles.srOnly} role="status" aria-live="polite" aria-atomic="true">{locationStatus}</p>
        <div className={compactMobile ? listing.desktopRefinements : undefined}>{children}</div>
      </div>
    </motion.div>
  </>;
}
