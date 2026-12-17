import { calculateHaversineKm } from "@/components/search/NHSearchExperience/searchData";
import type { DoctorPosition } from "@/features/search/doctorPosition";
import { FACILITIES, ITEMS, type HealthFacility, type HealthItem } from "../catalog";
import { healthFacilityServesCity } from "../healthFacilitySelection";
import { cityCatalogue } from "../design12/cityCatalogue";
import { facilityPins } from "./facilityPins";

export function nearestHealthUnit(position: DoctorPosition, facilities = FACILITIES) {
  let nearest: HealthFacility | undefined;
  let distance = Infinity;
  for (const facility of facilities) {
    const pin = facilityPins[facility.id];
    if (!pin) continue;
    const km = calculateHaversineKm(position.latitude, position.longitude, ...pin);
    if (km < distance) { distance = km; nearest = facility; }
  }
  return nearest;
}

export function isCampusReferral(unitId: string, item: HealthItem) {
  return (unitId === "1001" || unitId === "1002") && item.kind === "package" && item.facilityId === "1020";
}

export function unitCatalogue(unit?: HealthFacility) {
  if (!unit) return cityCatalogue("", [], []);
  const sharedPackages = unit.id === "1001" || unit.id === "1002";
  const centres = sharedPackages ? FACILITIES.filter(f => f.id === unit.id || f.id === "1020") : [unit];
  const items = ITEMS.filter(item => item.facilityId === unit.id ||
    isCampusReferral(unit.id, item));
  return cityCatalogue(unit.city, centres, items);
}

export function fallbackHealthUnit(city?: string, bookedId?: string | null) {
  const candidates = city ? FACILITIES.filter(unit => healthFacilityServesCity(unit, city)) : FACILITIES;
  return candidates.find(unit => unit.id === bookedId) ?? candidates.find(unit => unit.id === "prestige") ?? candidates[0];
}
