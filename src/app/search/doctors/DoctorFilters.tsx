"use client";

import SpecialtyTree from "../designs/d21/SpecialtyTree";
import SelectionTick from "@/components/ui/SelectionTick";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import { Fragment, useId, useLayoutEffect, useRef, useState } from "react";
import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
import { motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import { BadgeCheck, Building2, ChevronDown, Languages, Search, Stethoscope, UserRound } from "lucide-react";
import { doctorFilterOptions, type ConsultationMode, type DoctorFilters as Filters, type DoctorListingItem, type DoctorMultiFilterKey } from "@/features/search/doctorListing";
import { matchesDesign21Filter } from "@/features/search/design21Filters";
import { design21FilterOptions, matchesFilterOption, matchingAvailabilityOptions } from "@/features/search/design21FilterSearch";
import AvailabilityFilter from "./AvailabilityFilter";
import { keepFilterHeadingVisible, prepareFilterListToggle } from "./filterScrolling";
import styles from "./DoctorFilters.module.css";

interface Props {
  doctors: readonly DoctorListingItem[];
  value: Filters;
  matchingDoctors?: readonly DoctorListingItem[];
  onChange: (filters: Filters) => void;
  showAvailability?: boolean;
  showResultCounts?: boolean;
  availabilityEnabled?: boolean;
  mode?: ConsultationMode | "all";
  smartSearch?: boolean;
  specialtyHierarchy?: boolean;
  filterQuery?: string;
  hospitalLabel?: string;
  customDateLabel?: string;
  onClearCustomDate?: () => void;
}

const groups = [
  { key: "specialties", label: "Specialities", plural: "specialities", Icon: Stethoscope },
  { key: "expertise", label: "Expertise", plural: "areas of expertise", Icon: BadgeCheck },
  { key: "hospitals", label: "Hospital", plural: "hospitals", Icon: Building2 },
  { key: "languages", label: "Language", plural: "languages", Icon: Languages },
  { key: "genders", label: "Doctor gender", plural: "gender options", Icon: UserRound },
] as const;

export default function DoctorFilters({ doctors, matchingDoctors, value, onChange, showAvailability = true, showResultCounts = true, availabilityEnabled = true, mode = "hospital", smartSearch = false, specialtyHierarchy = false, filterQuery, hospitalLabel = "Hospitals & Clinics", customDateLabel, onClearCustomDate }: Props) {
  const id = useId();
  const reducedMotion = useReducedMotion();
  const transition = { duration: reducedMotion ? 0 : duration.fast, ease: ease.out };
  const [searches, setSearches] = useState<Partial<Record<DoctorMultiFilterKey, string>>>({});
  const [expanded, setExpanded] = useState<Partial<Record<DoctorMultiFilterKey, boolean>>>({});
  const finishListToggle = useRef<(() => void) | null>(null);
  useLayoutEffect(() => {
    const finish = finishListToggle.current;
    finishListToggle.current = null;
    finish?.();
  }, [expanded]);
  const [openGroup, setOpenGroup] = useState<DoctorMultiFilterKey | "availability" | null>("specialties");
  const combinedSearch = filterQuery !== undefined;
  const searching = Boolean(filterQuery?.trim());
  const availabilityMatches = matchingAvailabilityOptions(filterQuery ?? "", availabilityEnabled, value.availability, customDateLabel);
  const filterGroups = groups.filter(group => !specialtyHierarchy || group.key !== "expertise").map(group => {
    const label = group.key === "hospitals" ? hospitalLabel : group.label;
    const plural = group.key === "hospitals" && hospitalLabel !== "Hospital" ? hospitalLabel.toLowerCase() : group.plural;
    const counts = !smartSearch && matchingDoctors ? new Map(doctorFilterOptions(matchingDoctors, value, mode, group.key).map(option => [option.value, option.count])) : null;
    const allOptions = smartSearch ? design21FilterOptions(doctors, matchingDoctors, value, mode, group.key)
      : doctorFilterOptions(doctors, value, mode, group.key).map(option => counts ? { ...option, count: counts.get(option.value) ?? 0 } : option);
    const options = smartSearch ? allOptions.filter(option => group.key === "genders" || option.count > 0 || value[group.key].includes(option.value)) : allOptions;
    const search = filterQuery ?? searches[group.key] ?? "";
    const matching = options.filter(option => combinedSearch ? matchesFilterOption(label, option.value, search)
      : smartSearch ? matchesDesign21Filter(option.value, search) : option.value.toLowerCase().includes(search.trim().toLowerCase()));
    return { ...group, label, plural, allOptions, options, search, matching };
  });
  return (
    <div className={styles.filters}>
      {searching && filterGroups.every(group => !group.matching.length) && !(showAvailability && availabilityMatches.hasMatches) && <p className={styles.hint} role="status">No available filter options match “{filterQuery?.trim()}”. Try another term.</p>}
      {filterGroups.map((group) => {
        const { allOptions, options, search, matching } = group;
        const visible = search.trim() || expanded[group.key] ? matching : matching.filter((option, index) => index < 5 || value[group.key].includes(option.value));
        const hidden = matching.length - visible.length;
        const Icon = group.Icon;
        const open = searching || openGroup === group.key;
        const triggerId = `${id}-${group.key}-trigger`;
        const panelId = `${id}-${group.key}-panel`;
        const headingContent = <><Icon size={17} className={styles.groupIcon} aria-hidden /><span className={styles.groupLabel}>{group.label}</span>
          {value[group.key].length > 0 && <motion.span className={styles.count} initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={transition}>{value[group.key].length}</motion.span>}</>;
        return <Fragment key={group.key}>{(!searching || matching.length > 0) && <section className={styles.group} data-filter-group data-expanded={open} aria-labelledby={triggerId}>
          <div className={styles.groupHeader} data-filter-category-header><h3 className={styles.groupHeading}>{searching ? <span id={triggerId} className={styles.searchGroupTitle}>{headingContent}</span> : <button type="button" id={triggerId} className={`${styles.groupToggle} ${combinedSearch ? styles.unclutteredToggle : ""}`} aria-expanded={open} aria-controls={panelId}
            onClick={(event) => { if (open) keepFilterHeadingVisible(event.currentTarget); setOpenGroup(open ? null : group.key); }}>
            {headingContent}
            <ChevronDown size={16} className={styles.chevron} aria-hidden />
          </button>}</h3>
          {!combinedSearch && <button type="button" className={styles.clearGroup} disabled={value[group.key].length === 0} aria-hidden={value[group.key].length === 0}
            aria-label={`Clear ${group.label.toLowerCase()}`} title={`Clear ${group.label.toLowerCase()}`}
            onClick={() => { onChange({ ...value, [group.key]: [] }); document.getElementById(triggerId)?.focus({ preventScroll: true }); }}>Clear</button>}
          </div>
          <div id={panelId} className={styles.panel} aria-labelledby={triggerId} aria-hidden={!open} inert={!open}>
          {open && <motion.div initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={transition}>
          {specialtyHierarchy && group.key === "specialties" ? <SpecialtyTree doctors={matchingDoctors ?? doctors} value={value} mode={mode} onChange={onChange} showCounts={showResultCounts} /> : <>
          {!combinedSearch && (group.key === "hospitals" || options.length > 5 || search.trim()) && (
            <label data-field-frame className={styles.search}>
              <Search size={16} aria-hidden />
              <input type="search" value={search} onChange={(e) => setSearches({ ...searches, [group.key]: e.target.value })}
                placeholder={`Search ${group.label.toLowerCase()}`} aria-label={`Search ${group.label.toLowerCase()} filters`} />
            </label>
          )}
          <fieldset id={`${id}-${group.key}`} className={styles.options}>
            <legend className={styles.srOnly}>{group.label}</legend>
            {options.length === 0 && <p className={styles.hint} role="status">{smartSearch && allOptions.length > 0 ? "No options available with your current filters. Try clearing a filter." : `${group.label} details haven’t been provided for these doctors.`}</p>}
            {visible.map((option) => {
              const selected = value[group.key].includes(option.value);
              return <label key={option.value} className={styles.option} tabIndex={-1}>
                <span className={styles.checkControl}>
                  <input type="checkbox" checked={selected} disabled={group.key !== "genders" && !selected && option.count === 0}
                    onChange={() => {
                      if (smartSearch && selected && option.count === 0) {
                        const heading = document.getElementById(triggerId);
                        const target = searching ? heading?.closest("aside, dialog")?.querySelector<HTMLInputElement>("[data-filter-search] input") : heading;
                        target?.focus({ preventScroll: true });
                      }
                      onChange({ ...value, [group.key]: selected
                        ? value[group.key].filter((item) => item !== option.value) : [...value[group.key], option.value] });
                    }} />
                  <SelectionTick selected={selected} className={styles.checkIcon} />
                </span>
                <span className={styles.optionLabel}>{group.key === "hospitals" ? <ClinicLocationName location={option.value} /> : option.value}</span>{showResultCounts && <span className={styles.resultCount} aria-label={`${option.count} matching doctors`}>{option.count}</span>}
              </label>;
            })}
            {options.length > 0 && matching.length === 0 && <p className={styles.hint} role="status">No matches. Try another search.</p>}
          </fieldset>
          {!search.trim() && (hidden > 0 || expanded[group.key]) && options.length > 5 && <button type="button" className={styles.showMore} aria-expanded={Boolean(expanded[group.key])} aria-controls={`${id}-${group.key}`}
            aria-label={expanded[group.key] ? `Show fewer ${group.plural}` : `Show ${hidden} more ${group.plural}`}
            onClick={(event) => {
              finishListToggle.current = prepareFilterListToggle(event.currentTarget, !expanded[group.key]);
              setExpanded((previous) => ({ ...previous, [group.key]: !previous[group.key] }));
            }}><BookingActionLabel>{expanded[group.key] ? "Show less" : `Show ${hidden} more`}</BookingActionLabel></button>}
          </>}
          </motion.div>}
          </div>
        </section>}
          {group.key === "hospitals" && showAvailability && (!searching || availabilityMatches.hasMatches) && <AvailabilityFilter value={value.availability} enabled={availabilityEnabled} hideUnavailable={smartSearch} hideClear={combinedSearch} searchQuery={filterQuery} customDateLabel={customDateLabel} onClearCustomDate={onClearCustomDate}
            open={searching || openGroup === "availability"} onOpenChange={(open) => setOpenGroup(open ? "availability" : null)}
            onChange={(availability) => onChange({ ...value, availability })} />}
        </Fragment>;
      })}
    </div>
  );
}
