"use client";

import SpecialtyTree from "./SpecialtyTree";
import SelectionTick from "@/components/ui/SelectionTick";
import { useEffect, useId, useRef, type ComponentProps, type KeyboardEvent } from "react";
import { Search } from "lucide-react";
import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
import type DoctorFilters from "../../doctors/DoctorFilters";
import type MobileFilterPreferences from "./MobileFilterPreferences";
import { design21FilterOptions } from "@/features/search/design21FilterSearch";
import { matchesDesign21Filter } from "@/features/search/design21Filters";
import type { DoctorMultiFilterKey } from "@/features/search/doctorListing";
import { mobileFilterCategories as categories, mobileFilterCategoryCount, type MobileFilterCategory } from "@/features/search/mobileDoctorFilters";
import styles from "./MobileDoctorFilters.module.css";
import filterStyles from "../../doctors/DoctorFilters.module.css";

interface Props {
  filters: ComponentProps<typeof DoctorFilters>;
  preferences: ComponentProps<typeof MobileFilterPreferences>;
  resultCount: number;
  query: string;
  onQueryChange: (query: string) => void;
  activeCategory: MobileFilterCategory;
  onCategoryChange: (category: MobileFilterCategory) => void;
}

export default function MobileDoctorFilters({ filters, preferences: prefs, resultCount, query, onQueryChange, activeCategory: active, onCategoryChange }: Props) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const categoryRail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // A category chip can open a tab below the fold on a short mobile screen.
    const frame = requestAnimationFrame(() => {
      const rail = categoryRail.current;
      const selected = rail?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
      if (!rail || !selected || !rail.getClientRects().length) return;
      const bounds = rail.getBoundingClientRect();
      const tab = selected.getBoundingClientRect();
      if (tab.bottom > bounds.bottom) rail.scrollTop += tab.bottom - bounds.bottom;
      else if (tab.top < bounds.top) rail.scrollTop += tab.top - bounds.top;
    });
    return () => cancelAnimationFrame(frame);
  }, [active]);
  const category = categories.find(item => item.key === active)!;
  const facet = active in filters.value && active !== "availability" ? active as DoctorMultiFilterKey : null;
  const options = facet ? design21FilterOptions(filters.doctors, filters.matchingDoctors, filters.value, filters.mode ?? "all", facet)
    .filter(option => (facet === "genders" || option.count > 0 || filters.value[facet].includes(option.value)) && matchesDesign21Filter(option.value, query)) : [];
  const count = (key: MobileFilterCategory) => mobileFilterCategoryCount(key, {
    filters: filters.value, date: prefs.date, video: prefs.video, history: prefs.history, sort: prefs.earliest ? "earliest" : "relevance",
  });
  const selectCategory = (key: MobileFilterCategory) => { onCategoryChange(key); onQueryChange(""); if (panel.current) panel.current.scrollTop = 0; };
  const navigate = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = event.key === "ArrowDown" ? (index + 1) % categories.length
      : event.key === "ArrowUp" ? (index + categories.length - 1) % categories.length
      : event.key === "Home" ? 0 : event.key === "End" ? categories.length - 1 : null;
    if (next === null) return;
    event.preventDefault(); selectCategory(categories[next].key);
    document.getElementById(`${id}-${categories[next].key}`)?.focus();
  };

  return <div className={styles.layout}>
    <div ref={categoryRail} className={styles.categories} role="tablist" aria-label="Filter categories" aria-orientation="vertical">
      {categories.map((item, index) => <button key={item.key} type="button" role="tab" id={`${id}-${item.key}`}
        aria-selected={active === item.key} aria-controls={`${id}-panel`} tabIndex={active === item.key ? 0 : -1}
        onClick={() => selectCategory(item.key)} onKeyDown={event => navigate(event, index)}>
        <span>{item.label}</span>{count(item.key) > 0 && <span className={styles.count} aria-label={`${count(item.key)} selected`}>{count(item.key)}</span>}
      </button>)}
    </div>
    <div ref={panel} className={styles.panel} role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${active}`} tabIndex={0}>
      {category.search && <label data-field-frame className={styles.search} data-filter-search><Search size={16} aria-hidden />
        <input type="search" value={query} onChange={event => onQueryChange(event.target.value)} placeholder={`Search ${category.search}`} aria-label={`Search ${category.search}`} />
      </label>}
      {active === "specialties" && <SpecialtyTree doctors={filters.matchingDoctors ?? filters.doctors} value={filters.value} mode={filters.mode} onChange={filters.onChange} query={query} />}
      {facet && facet !== "specialties" && <fieldset className={styles.options}><legend className={styles.srOnly}>{category.label}</legend>
        {options.map(option => <label key={option.value} className={styles.option}>
          <span className={styles.selectionControl}><input type="checkbox" checked={filters.value[facet].includes(option.value)} onChange={() => filters.onChange({ ...filters.value,
            [facet]: filters.value[facet].includes(option.value) ? filters.value[facet].filter(value => value !== option.value) : [...filters.value[facet], option.value],
          })} /><SelectionTick selected={filters.value[facet].includes(option.value)} className={filterStyles.checkIcon} /></span><span>{facet === "hospitals" ? <ClinicLocationName location={option.value} /> : option.value}</span>
        </label>)}
        {!options.length && <p className={styles.hint} role="status">{query ? "No matches. Try another search." : "No options available with these filters."}</p>}
      </fieldset>}
      {active === "availability" && <fieldset className={styles.options}><legend className={styles.srOnly}>Appointment availability</legend>
        {([['any', 'Any date'], ['today', 'Today'], ['tomorrow', 'Tomorrow'], ['week', 'Next 7 days']] as const).map(([value, label]) => <label key={value} className={styles.option}>
          <input type="radio" name={`${id}-availability`} checked={!prefs.date && filters.value.availability === value}
            disabled={value !== "any" && !filters.availabilityEnabled && filters.value.availability !== value}
            onChange={() => { prefs.onDateChange(""); filters.onChange({ ...filters.value, availability: value }); }} /><span>{label}</span>
        </label>)}
        {prefs.date && <button type="button" className={styles.textAction} onClick={() => prefs.onDateChange("")}>Clear date</button>}
      </fieldset>}
      {active === "consultation" && <fieldset className={styles.options}><legend className={styles.srOnly}>Consultation</legend>
        <label className={styles.option}><input type="radio" name={`${id}-consultation`} checked={!prefs.video} onChange={() => { if (prefs.video) prefs.onVideoChange(); }} /><span>All consultations</span></label>
        <label className={styles.option}><input type="radio" name={`${id}-consultation`} checked={prefs.video} onChange={() => { if (!prefs.video) prefs.onVideoChange(); }} /><span>Video consultation</span></label>
      </fieldset>}
      {active === "preferences" && <fieldset className={styles.options}><legend className={styles.srOnly}>Preferences</legend>
        <label className={styles.option}><span className={styles.selectionControl}><input type="checkbox" checked={prefs.earliest} onChange={prefs.onEarliestChange} /><SelectionTick selected={prefs.earliest} className={filterStyles.checkIcon} /></span><span>Earliest slot first</span></label>
        {prefs.historyRequiresLogin ? <button type="button" className={styles.signIn} onClick={prefs.onHistoryChange} aria-haspopup="dialog"><span>Previously consulted</span><span>Sign in to view your doctors</span></button>
          : <label className={styles.option}><span className={styles.selectionControl}><input type="checkbox" checked={prefs.history} onChange={prefs.onHistoryChange} /><SelectionTick selected={prefs.history} className={filterStyles.checkIcon} /></span><span>Previously consulted</span></label>}
      </fieldset>}
      {resultCount === 0 && <p className={styles.hint} role="status">No doctors match. Clear a selection or try another category.</p>}
    </div>
  </div>;
}
