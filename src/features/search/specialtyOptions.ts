import { specialtyPractices } from "@/features/booking/design20/specialtyPractices";
import { filterDoctors, type DoctorFilters, type DoctorListingItem, type ConsultationMode } from "./doctorListing";
import { doctorSpecialtyNames, matchingSpecialtyIds, specialtyState, specialtyTree, type SpecialtyNode } from "./specialtyHierarchy";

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
  // A doctor can match multiple children of a branch, or appear at several centres.
  const doctorsByNode = new Map<string, Set<string>>();
  for (const doctor of eligible) {
    for (const name of names(doctor)) {
      for (const id of matchingSpecialtyIds(name)) {
        const ids = doctorsByNode.get(id);
        if (ids) ids.add(doctor.id);
        else doctorsByNode.set(id, new Set([doctor.id]));
      }
    }
  }
  const build = (node: SpecialtyNode): SpecialtyOption | null => {
    const count = doctorsByNode.get(node.id)?.size ?? 0;
    const children = node.children.map(build).filter((child): child is SpecialtyOption => child !== null);
    return count || children.length || specialtyState(node, filters.specialties) !== "empty" ? { ...node, count, children } : null;
  };
  return specialtyTree.map(build).filter((node): node is SpecialtyOption => node !== null);
}
