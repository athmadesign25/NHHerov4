"use client";

import controls from "@/components/ui/ListingControls.module.css";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import FacilityDirectoryHero from "./FacilityDirectoryHero";
import useFacilityOrganFilter from "@/components/facility/useFacilityOrganFilter";
import LibraryDiscoveryDock from "@/components/ui/LibraryDiscoveryDock";
import { DEFAULT_ORGAN_FILTER_OPTIONS } from "@/components/ui/OrganSystemChipsCarousel";
import SearchCityPicker from "@/components/ui/search-location/SearchCityPicker";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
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
const FACILITY_DIRECTORY_SIBLINGS = [
  { label: "Hospitals & Clinics", href: "/hospitals-clinics" },
  { label: "Hospitals", href: "/hospitals" },
  { label: "Clinics", href: "/clinics" },
];
const nearbyRadiusKm = 25;

export default function FacilityDirectory({
  facilities,
  initialType = "all",
  scope = "all",
}: {
  facilities: DirectoryFacility[];
  initialType?: DirectoryFacility["type"] | "all";
  scope?: DirectoryFacility["type"] | "all";
}) {
  const scopedFacilities = useMemo(
    () => (scope === "all" ? facilities : facilities.filter((f) => f.type === scope)),
    [facilities, scope]
  );
  const lockedScope = scope !== "all";
  const { pageMotionStyle } = useLibraryHeroBlendShrink();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("All");
  const [kind, setKind] = useState<string>(lockedScope ? scope : initialType);
  const [selectedSpecialities, setSelectedSpecialities] = useState<string[]>([]);
  const reducedMotion = useReducedMotion();
  const { showOrganFilters, organ, setOrgan } = useFacilityOrganFilter();
  const [letter, setLetter] = useState<string | null>(null);
  const [position, setPosition] = useState<DoctorPosition>();
  const [notice, setNotice] = useState("");
  const [locating, setLocating] = useState(false);
  const request = useRef(0);
  const cities = useMemo(() => [...new Set(scopedFacilities.map(f => f.city))].sort().map(value => ({ value, label: value })), [scopedFacilities]);
  const specialities = useMemo(() => [...new Set(scopedFacilities.flatMap(f => f.specialities))].sort(), [scopedFacilities]);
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

  const ranked = useMemo(() => scopedFacilities.map(f => ({
    facility: f, distance: position && f.latitude != null && f.longitude != null
      ? calculateHaversineKm(position.latitude, position.longitude, f.latitude, f.longitude) : Infinity,
  })).sort((a, b) => a.distance === b.distance ? 0 : a.distance - b.distance), [scopedFacilities, position]);
  const terms = query.trim().toLowerCase().replaceAll("bengaluru", "bangalore").split(/\s+/);
  const selectedCities = city === "All" ? [] : city.split(",");
  const effectiveKind = lockedScope ? scope : kind;
  const candidates = ranked.filter(({ facility: f }) => {
    const searchable = [f.name, f.place, f.address, ...f.specialities].join(" ").toLowerCase();
    return (!selectedCities.length || selectedCities.includes(f.city)) && (effectiveKind === "all" || effectiveKind === f.type)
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
    setQuery(""); setCity("All"); setSelectedSpecialities([]); setOrgan(null); setKind(lockedScope ? scope : "all"); setLetter(null); setNotice("");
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
  if (letter) appliedFilters.push({ key: "letter", label: `Starts with ${letter}`, remove: () => setLetter(null) });
  if (query.trim()) appliedFilters.push({ key: "query", label: query.trim(), remove: () => setQuery("") });

  const heroParameters =
    scope === "hospital"
      ? [
          { value: scopedFacilities.length, label: "Hospitals" },
          { value: cities.length, label: "Cities" },
          { value: specialities.length, label: "Specialities & services" },
        ]
      : scope === "clinic"
        ? [
            { value: scopedFacilities.length, label: "Clinics" },
            { value: cities.length, label: "Cities" },
            { value: specialities.length, label: "Specialities & services" },
          ]
        : [
            { value: facilities.filter(f => f.type === "hospital").length, label: "Hospitals" },
            { value: facilities.filter(f => f.type === "clinic").length, label: "Clinics" },
            { value: cities.length, label: "Cities" },
            { value: specialities.length, label: "Specialities & services" },
          ];

  const currentTitle =
    scope === "hospital" ? "Hospitals" : scope === "clinic" ? "Clinics" : "Hospitals & Clinics";

  return <motion.div className={styles.directoryPage} style={pageMotionStyle}>
    <FacilityDirectoryHero scope={scope} parameters={heroParameters} />
    <LibraryDiscoveryDock followsHero id="facility-directory" currentTitle={currentTitle}
      parentLabel={lockedScope ? "Hospitals & Clinics" : ""}
      parentHref={lockedScope ? "/hospitals-clinics" : undefined}
      siblingPages={FACILITY_DIRECTORY_SIBLINGS}
      showBreadcrumbSwitcher
      searchPlaceholder={scope === "hospital" ? "Search hospitals" : scope === "clinic" ? "Search clinics" : "Search"}
      searchAriaLabel={scope === "hospital" ? "Search hospitals by name or area" : scope === "clinic" ? "Search clinics by name or area" : "Search facilities by name or area"}
      searchQuery={query} onSearchChange={v => { setQuery(v); setLetter(null); }} gradId={`facility-search-${scope}`}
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
          countResults={(values, nextOrgan) => candidates.filter(({ facility }) =>
            (!nextOrgan || facility.specialities.some(name => organs[nextOrgan]?.test(name)))
            && (!values.length || facility.specialities.some(name => values.includes(name)))).length}
        />
      }
      appliedFilters={appliedFilters.length > 0 && (
        <div className={styles.appliedFilters} role="group" aria-label="Active filters">
          {appliedFilters.map(filter => <AppliedFilterChip key={filter.key} label={filter.label} tone="neutral"
            reducedMotion={!!reducedMotion} onRemove={button => {
              const next = button.nextElementSibling ?? button.previousElementSibling
                ?? button.closest("[data-discovery-toolbar]")?.querySelector('input[type="search"]');
              if (next instanceof HTMLElement) next.focus({ preventScroll: true });
              filter.remove();
            }} />)}
        </div>
      )}
      subFilterChips={lockedScope ? [] : facilityTypes} subFiltersBelowOrgans subFilterLabel="Facility type"
      selectedSubFilter={effectiveKind} onSelectSubFilter={lockedScope ? undefined : value => { setKind(value); setLetter(null); }}
      showOrgans={showOrganFilters} organOptions={organOptions} selectedOrgan={organ} onClearOrgan={() => { setOrgan(null); setLetter(null); }}
      onToggleOrgan={v => { setOrgan(v === organ ? null : v); setLetter(null); }}
      availableLetters={letters} selectedLetter={letter} onSelectLetter={setLetter}
      hasAdditionalFilters={city !== "All" || selectedSpecialities.length > 0 || (!lockedScope && kind !== "all")}
      headingText={effectiveKind === "all" ? "Hospitals & clinics" : effectiveKind === "clinic" ? "Clinics" : "Hospitals"}
      resultCount={visible.length} onResetAll={reset}>
      <div className={styles.grid} data-count={visible.length > 0 ? Math.min(visible.length, 3) : 0}>
        {notice && <p role="status" className={styles.message}>{notice}</p>}
        {visible.map(({ facility, distance }) => <FacilityCard key={facility.id} facility={facility} selectedSpecialities={selectedSpecialities} nearby={distance <= nearbyRadiusKm} />)}
        {!visible.length && <div className={styles.message}><p>No {scope === "hospital" ? "hospitals" : scope === "clinic" ? "clinics" : "facilities"} match these filters.</p><button className={controls.secondary} onClick={reset}>Clear filters</button></div>}
      </div>
    </LibraryDiscoveryDock>
    <BlogCtaBanner bg="white" title="Connect with a Narayana Health Specialist Today"
      primaryBtn={{ href: "/book-an-appointment", text: "Book Doctor Appointment" }} />
    <ClinicalFloatingSideActions consultHref="/book-an-appointment" />
  </motion.div>;
}
