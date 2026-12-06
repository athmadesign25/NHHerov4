import type { DoctorFilters, DoctorMultiFilterKey, DoctorSort } from "./doctorListing";

export type MobileFilterCategory = DoctorMultiFilterKey | "availability" | "consultation" | "preferences";

export const mobileFilterCategories: { key: MobileFilterCategory; label: string; search?: string }[] = [
  { key: "specialties", label: "Speciality", search: "specialities" },
  { key: "hospitals", label: "Hospitals & Clinics", search: "hospitals" },
  { key: "availability", label: "Availability" },
  { key: "consultation", label: "Consultation" },
  { key: "expertise", label: "Expertise", search: "expertise" },
  { key: "genders", label: "Gender" },
  { key: "languages", label: "Language", search: "languages" },
  { key: "preferences", label: "Preferences" },
];

export interface MobileFilterDraft {
  filters: DoctorFilters;
  date: string;
  video: boolean;
  sort: DoctorSort;
  history: boolean;
}

export function mobileFilterCategoryCount(category: MobileFilterCategory, draft: MobileFilterDraft): number {
  switch (category) {
    case "availability": return Number(Boolean(draft.date) || draft.filters.availability !== "any");
    case "consultation": return Number(draft.video);
    case "preferences": return Number(draft.history) + Number(draft.sort === "earliest");
    default: return draft.filters[category].length;
  }
}

/** A stable category order keeps the row predictable as selections change. */
export function appliedMobileFilterCategories(applied: MobileFilterDraft) {
  return mobileFilterCategories
    .map(category => ({ ...category, count: mobileFilterCategoryCount(category.key, applied) }))
    .filter(category => category.count > 0);
}

/** Clear the category's draft while preserving all other pending edits. */
export function resetMobileFilterCategory(category: MobileFilterCategory, draft: MobileFilterDraft): MobileFilterDraft {
  switch (category) {
    case "availability": return { ...draft, date: "", filters: { ...draft.filters, availability: "any" } };
    case "consultation": return { ...draft, video: false };
    case "preferences": return { ...draft, history: false, sort: draft.sort === "earliest" ? "relevance" : draft.sort };
    default: return { ...draft, filters: { ...draft.filters, [category]: [] } };
  }
}

/** Commit only this category's reset, never the sheet's other draft selections. */
export function resetMobileFilterCategoryParams(category: MobileFilterCategory, applied: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams(applied);
  switch (category) {
    case "availability":
      next.delete("availability");
      next.delete("appointmentDate");
      break;
    case "consultation":
      next.delete("mode");
      break;
    case "preferences":
      next.delete("previouslyBooked");
      if (next.get("sort") === "earliest") next.delete("sort");
      break;
    default: next.delete(category);
  }
  return next;
}

/** Clear every applied filter while retaining the search, city and preview route. */
export function resetAllMobileFiltersParams(applied: URLSearchParams): URLSearchParams {
  const next = mobileFilterCategories.reduce((params, category) => resetMobileFilterCategoryParams(category.key, params), new URLSearchParams(applied));
  next.delete("sort");
  next.delete("nearby");
  next.delete("oneClinic");
  return next;
}
