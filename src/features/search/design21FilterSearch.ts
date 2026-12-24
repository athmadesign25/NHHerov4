import { specialtyOptions } from "./specialtyOptions";
import { specialtyNodes, specialtySearchMatches, specialtyState, toggleSpecialty } from "./specialtyHierarchy";
import { availabilityLabels, doctorFilterOptions, emptyDoctorFilters, filterDoctors, type AvailabilityFilter, type ConsultationMode, type DoctorFilters, type DoctorListingItem, type DoctorMultiFilterKey } from "./doctorListing";
import { matchesDesign21Filter } from "./design21Filters";

/** A category match reveals its options; a value match keeps its category context. */
export function matchesFilterOption(category: string, value: string, query: string): boolean {
  return matchesDesign21Filter(category, query) || matchesDesign21Filter(value, query);
}

export function matchingAvailabilityOptions(query: string, enabled: boolean, selected: AvailabilityFilter, customDateLabel?: string) {
  const dates = (["today", "tomorrow", "week"] as const).filter(date =>
    (enabled || (!customDateLabel && selected === date)) && matchesFilterOption("Availability", availabilityLabels[date], query));
  const custom = Boolean(customDateLabel && matchesFilterOption("Availability", customDateLabel, query));
  return { dates, custom, hasMatches: dates.length > 0 || custom };
}

/** Shared facet source for browsing and search, including selected zero-result values. */
export function design21FilterOptions(doctors: readonly DoctorListingItem[], matchingDoctors: readonly DoctorListingItem[] | undefined, filters: DoctorFilters, mode: ConsultationMode | "all", key: DoctorMultiFilterKey) {
  const counts = matchingDoctors ? new Map(doctorFilterOptions(matchingDoctors, filters, mode, key).map(option => [option.value, option.count])) : null;
  const source = key === "expertise" && filters.specialties.length
    ? filterDoctors(doctors, { ...emptyDoctorFilters(), specialties: filters.specialties }, "all") : doctors;
  const options = doctorFilterOptions(source, filters, mode, key).map(option => counts ? { ...option, count: counts.get(option.value) ?? 0 } : option);
  if (key !== "genders") return options;
  // Keep all gender choices visible even when the current results have no match.
  const genders = ["Male", "Female", "Other"];
  return [
    ...genders.map(value => options.find(option => option.value === value) ?? { value, count: 0 }),
    ...options.filter(option => !genders.includes(option.value)),
  ];
}

export interface FilterSearchOption { id: string; label: string; selected: boolean; mixed?: boolean; nextFilters: DoctorFilters; clearCustomDate?: boolean }
export interface FilterSearchGroup { key: string; label: string; options: FilterSearchOption[] }

export function design21FilterSearchGroups({ doctors, matchingDoctors, value, mode = "all", availabilityEnabled = true, showAvailability = true, customDateLabel, hospitalLabel = "Hospitals & Clinics" }: {
  doctors: readonly DoctorListingItem[]; matchingDoctors?: readonly DoctorListingItem[]; value: DoctorFilters;
  mode?: ConsultationMode | "all"; availabilityEnabled?: boolean; showAvailability?: boolean; customDateLabel?: string; hospitalLabel?: string;
}, query: string): FilterSearchGroup[] {
  if (!query.trim()) return [];
  const categories = [
    ["hospitals", hospitalLabel],
    ["languages", "Language"], ["genders", "Doctor gender"],
  ] as const;
  const groups: FilterSearchGroup[] = categories.map(([key, label]) => ({ key, label,
    options: design21FilterOptions(doctors, matchingDoctors, value, mode, key)
      .filter(option => (key === "genders" || option.count > 0 || value[key].includes(option.value)) && matchesFilterOption(label, option.value, query))
      .map(option => {
        const selected = value[key].includes(option.value);
        return { id: `${key}:${option.value}`, label: option.value, selected,
          nextFilters: { ...value, [key]: selected ? value[key].filter(item => item !== option.value) : [...value[key], option.value] } };
      }),
  }));
  const branches = specialtyOptions(matchingDoctors ?? doctors, value, mode);
  const flatten = (nodes: typeof branches): typeof branches => nodes.flatMap(node => [node, ...flatten(node.children)]);
  groups.unshift({ key: "specialties", label: "Specialities", options: flatten(branches)
    .filter(node => specialtySearchMatches(node, query))
    .map(option => {
      const node = specialtyNodes.get(option.id)!;
      const state = specialtyState(node, value.specialties);
      return { id: node.id, label: node.path.join(" › "), selected: state === "checked", mixed: state === "mixed",
        nextFilters: { ...value, expertise: [], specialties: toggleSpecialty(value.specialties, node) } };
    }) });
  if (showAvailability) {
    const matches = matchingAvailabilityOptions(query, availabilityEnabled, value.availability, customDateLabel);
    const options: FilterSearchOption[] = matches.dates.map(date => ({ id: `availability:${date}`, label: availabilityLabels[date],
      selected: !customDateLabel && value.availability === date,
      nextFilters: { ...value, availability: !customDateLabel && value.availability === date ? "any" : date } }));
    if (matches.custom && customDateLabel) options.unshift({ id: "availability:custom", label: customDateLabel, selected: true, nextFilters: { ...value, availability: "any" }, clearCustomDate: true });
    groups.splice(3, 0, { key: "availability", label: "Availability", options });
  }
  return groups.filter(group => group.options.length > 0);
}
