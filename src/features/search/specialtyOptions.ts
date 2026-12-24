import { specialtyPractices } from "@/features/booking/design20/specialtyPractices";
import { filterDoctors, type DoctorFilters, type DoctorListingItem, type ConsultationMode } from "./doctorListing";
import { doctorSpecialtyNames, matchesSpecialtySelection, specialtyState, specialtyTree, type SpecialtyNode } from "./specialtyHierarchy";

export interface SpecialtyOption extends SpecialtyNode { count: number; children: SpecialtyOption[] }

export function specialtyOptions(doctors: readonly DoctorListingItem[], filters: DoctorFilters, mode: ConsultationMode | "all" = "all"): SpecialtyOption[] {
  // Date/history eligibility is supplied by the caller. Ignore this facet itself
  // so selecting one branch never hides the other available branches.
  const eligible = filterDoctors(doctors, { ...filters, specialties: [], expertise: [], availability: "any" }, mode);
  const names = (doctor: DoctorListingItem) => {
    const practices = specialtyPractices(doctor.id);
    return practices && filters.hospitals.length
      ? Object.keys(practices).filter(name => practices[name].some(hospital => filters.hospitals.includes(hospital)))
      : doctorSpecialtyNames(doctor);
  };
  const build = (node: SpecialtyNode): SpecialtyOption | null => {
    const count = new Set(eligible.filter(doctor => matchesSpecialtySelection(names(doctor), [node.id])).map(doctor => doctor.id)).size;
    const children = node.children.map(build).filter((child): child is SpecialtyOption => child !== null);
    return count || children.length || specialtyState(node, filters.specialties) !== "empty" ? { ...node, count, children } : null;
  };
  return specialtyTree.map(build).filter((node): node is SpecialtyOption => node !== null);
}
