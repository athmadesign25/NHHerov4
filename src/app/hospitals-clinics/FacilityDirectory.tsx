"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import ListingHeroSection from "@/components/ui/ListingHeroSection";
import useFacilityOrganFilter from "@/components/facility/useFacilityOrganFilter";
import LibraryDiscoveryDock from "@/features/hospital-directory/components/ui/LibraryDiscoveryDock";
import { DEFAULT_ORGAN_FILTER_OPTIONS } from "@/features/hospital-directory/components/ui/OrganSystemChipsCarousel";
import SearchCityPicker from "@/components/ui/search-location/SearchCityPicker";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import FullFoldLibraryBackdrop from "@/components/ui/FullFoldLibraryBackdrop";
import { requestDoctorPosition, type DoctorPosition } from "@/features/search/doctorPosition";
import { calculateHaversineKm } from "@/components/search/NHSearchExperience/searchData";
import type { DirectoryFacility } from "./facilities";
import AppliedFilterChip from "@/app/search/doctors/AppliedFilterChip";
import FacilityCard from "./FacilityCard";
import SpecialityPicker from "./SpecialityPicker";
import styles from "./Directory.module.css";

import { organs } from "./organPatterns";

const facilityTypes = [
  { id: "hospital", label: "Hospitals" },
  { id: "clinic", label: "Clinics" },
] as const;
const nearbyRadiusKm = 25;

export default function FacilityDirectory({ facilities, initialType = "all" }: {
  facilities: DirectoryFacility[]; initialType?: DirectoryFacility["type"] | "all";
}) {
  const { pageMotionStyle, isFullFoldStage } = useLibraryHeroBlendShrink();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("All");
  const [kind, setKind] = useState<string>(initialType);
  const [selectedSpecialities, setSelectedSpecialities] = useState<string[]>([]);
  const reducedMotion = useReducedMotion();
  const { showOrganFilters, organ, setOrgan } = useFacilityOrganFilter();
  const [letter, setLetter] = useState<string | null>(null);
  const [position, setPosition] = useState<DoctorPosition>();
  const [notice, setNotice] = useState("");
  const [locating, setLocating] = useState(false);
  const request = useRef(0);
  const cities = useMemo(() => [...new Set(facilities.map(f => f.city))].sort().map(value => ({ value, label: value })), [facilities]);
  const specialities = useMemo(() => [...new Set(facilities.flatMap(f => f.specialities))].sort(), [facilities]);
  const organOptions = DEFAULT_ORGAN_FILTER_OPTIONS.filter(o => specialities.some(s => organs[o.value]?.test(s)));

  const detect = useCallback(async (explicit: boolean) => {
    const id = ++request.current;
    setLocating(true);
    const result = await requestDoctorPosition(() => request.current === id);
    if (id !== request.current) return;
    setLocating(false);
    if (result.position) {
      setPosition(result.position);
      if (explicit) setCity("All");
      setNotice("");
    } else if (explicit) setNotice("Location unavailable. Choose a city to find care.");
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedCity = params.get("city") ?? params.get("location");
    const requestedCities = requestedCity?.toLowerCase().split(",").map(name => name.trim()) ?? [];
    const matched = cities.filter(city => requestedCities.includes(city.value.toLowerCase()));
    if (matched.length) setCity(matched.map(city => city.value).join(","));
    setQuery(params.get("q") ?? params.get("search") ?? params.get("query") ?? "");
    void detect(false);
    return () => { request.current++; };
  }, [cities, detect]);

  const ranked = useMemo(() => facilities.map(f => ({
    facility: f, distance: position && f.latitude != null && f.longitude != null
      ? calculateHaversineKm(position.latitude, position.longitude, f.latitude, f.longitude) : Infinity,
  })).sort((a, b) => a.distance === b.distance ? 0 : a.distance - b.distance), [facilities, position]);
  const terms = query.trim().toLowerCase().replaceAll("bengaluru", "bangalore").split(/\s+/);
  const selectedCities = city === "All" ? [] : city.split(",");
  const candidates = ranked.filter(({ facility: f }) => {
    const searchable = [f.name, f.place, f.address, ...f.specialities].join(" ").toLowerCase();
    return (!selectedCities.length || selectedCities.includes(f.city)) && (kind === "all" || kind === f.type)
      && terms.every(term => searchable.includes(term));
  });
  const specialityCounts = new Map<string, number>();
  for (const { facility } of candidates) {
    for (const name of facility.specialities) {
      specialityCounts.set(name, (specialityCounts.get(name) ?? 0) + 1);
    }
  }
  const organMatches = candidates.filter(({ facility }) =>
    !organ || facility.specialities.some(name => organs[organ]?.test(name)));
  const filtered = organMatches.filter(({ facility }) => !selectedSpecialities.length || facility.specialities.some(name => selectedSpecialities.includes(name)));
  const letters = new Set(filtered.map(({ facility }) => facility.name[0].toUpperCase()));
  const visible = filtered.filter(({ facility }) => !letter || facility.name[0].toUpperCase() === letter);
  function reset() {
    setQuery(""); setCity("All"); setSelectedSpecialities([]); setOrgan(null); setKind("all"); setLetter(null); setNotice("");
  }

  const appliedFilters = [
    ...selectedCities.map(value => ({
      key: `city-${value}`, label: value,
      remove: () => setCity(selectedCities.filter(name => name !== value).join(",") || "All"),
    })),
    ...selectedSpecialities.map(value => ({
      key: `speciality-${value}`, label: value,
      remove: () => setSelectedSpecialities(current => current.filter(name => name !== value)),
    })),
  ];
  if (organ) appliedFilters.push({ key: "organ", label: organOptions.find(option => option.value === organ)?.label ?? organ, remove: () => setOrgan(null) });
  const facilityType = facilityTypes.find(type => type.id === kind);
  if (facilityType) appliedFilters.push({ key: "kind", label: facilityType.label, remove: () => setKind("all") });
  if (letter) appliedFilters.push({ key: "letter", label: `Starts with ${letter}`, remove: () => setLetter(null) });
  if (query.trim()) appliedFilters.push({ key: "query", label: query.trim(), remove: () => setQuery("") });

  return <motion.div style={{ position: "relative", ...pageMotionStyle }}>
    <FullFoldLibraryBackdrop
      src="/images/hospitals/cardiac-sciences-campus.webp"
      alt="Narayana Institute of Cardiac Sciences campus in Bommasandra"
      heroId="facilities"
      belowHeroId="facility-directory"
      rightFocal
    />
    <ListingHeroSection id="facilities" title="Hospitals & Clinics" rightFocal
      hideBackdropMedia={isFullFoldStage}
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Hospitals & Clinics" }]}
      subtext="Find a hospital or neighbourhood clinic, explore its specialities and book a doctor at the location that works for you."
      backgroundImage="/images/hospitals/cardiac-sciences-campus.webp" imageAlt="Narayana Institute of Cardiac Sciences campus in Bommasandra"
      parameters={[
        { value: facilities.filter(f => f.type === "hospital").length, label: "Hospitals" },
        { value: facilities.filter(f => f.type === "clinic").length, label: "Clinics" },
        { value: cities.length, label: "Cities" }, { value: specialities.length, label: "Specialities & services" },
      ]} />
    <LibraryDiscoveryDock followsHero id="facility-directory" currentTitle="Hospitals & Clinics"
      parentLabel="" showBreadcrumbSwitcher={false}
      searchPlaceholder="Search" searchAriaLabel="Search facilities by name or area"
      searchQuery={query} onSearchChange={v => { setQuery(v); setLetter(null); }} gradId="facility-search"
      searchPrefix={<SearchCityPicker placeholder="Location" cities={cities} value={city} applyOnMobile showDeviceLocation busy={locating}
        className={styles.city} onChange={value => {
          setLetter(null);
          if (value === "__device") { void detect(true); return; }
          request.current++; setLocating(false); setCity(value); setNotice("");
        }} />}
      searchFilter={
        <SpecialityPicker
          options={specialities.filter(name => specialityCounts.has(name) || selectedSpecialities.includes(name))}
          counts={specialityCounts} selected={selectedSpecialities}
          organs={showOrganFilters ? organOptions : []} organ={organ} organPatterns={organs}
          onApply={(values, nextOrgan) => { setSelectedSpecialities(values); setOrgan(nextOrgan); setLetter(null); }}
        />
      }
      appliedFilters={appliedFilters.length > 0 && (
        <div className={styles.appliedFilters} role="group" aria-label="Active filters">
          {appliedFilters.map(filter => <AppliedFilterChip key={filter.key} label={filter.label} tone="neutral"
            reducedMotion={!!reducedMotion} onRemove={button => {
              const next = button.nextElementSibling ?? button.previousElementSibling
                ?? button.parentElement?.parentElement?.querySelector("input");
              if (next instanceof HTMLElement) next.focus({ preventScroll: true });
              filter.remove();
            }} />)}
        </div>
      )}
      subFilterChips={facilityTypes} subFiltersBelowOrgans subFilterLabel="Facility type"
      selectedSubFilter={kind} onSelectSubFilter={value => { setKind(value); setLetter(null); }}
      showOrgans={showOrganFilters} organOptions={organOptions} selectedOrgan={organ} onClearOrgan={() => { setOrgan(null); setLetter(null); }}
      onToggleOrgan={v => { setOrgan(v === organ ? null : v); setLetter(null); }}
      availableLetters={letters} selectedLetter={letter} onSelectLetter={setLetter}
      hasAdditionalFilters={city !== "All" || selectedSpecialities.length > 0 || kind !== "all"}
      headingText={kind === "all" ? "Hospitals & clinics" : kind === "clinic" ? "Clinics" : "Hospitals"}
      resultCount={visible.length} onResetAll={reset}>
      <div className={styles.grid}>
        {notice && <p role="status" className={styles.message}>{notice}</p>}
        {visible.map(({ facility, distance }) => <FacilityCard key={facility.id} facility={facility} selectedSpecialities={selectedSpecialities} nearby={distance <= nearbyRadiusKm} />)}
        {!visible.length && <div className={styles.message}><p>No facilities match these filters.</p><button className={styles.control} onClick={reset}>Clear filters</button></div>}
      </div>
    </LibraryDiscoveryDock>
    <BlogCtaBanner bg="white" title="Connect with a Narayana Health Specialist Today"
      primaryBtn={{ href: "/book-an-appointment", text: "Book Doctor Appointment" }} />
    <ClinicalFloatingSideActions consultHref="/book-an-appointment" />
  </motion.div>;
}
