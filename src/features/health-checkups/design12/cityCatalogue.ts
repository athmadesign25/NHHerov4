import { cartTotal, type HealthFacility, type HealthItem } from "../catalog";
import { healthFacilityServesCity } from "../healthFacilitySelection";

export type CitySelection = { unitId?: string; city: string; keys: string[]; preferred?: string; memberId: string | null };
export type CityOffering = { key: string; item: HealthItem; offers: HealthItem[]; varies: boolean };
export type VisitOption = { facility: HealthFacility; items: HealthItem[]; total: number };

// Packages are purchased as a specific centre's offer. For tests, match the
// published identity and specimen/inclusion metadata, never a fuzzy name.
export function offeringKey(item: HealthItem) {
  if (item.kind === "package") return item.id;
  return JSON.stringify([item.code || item.slug || item.id, item.name.trim().toLowerCase(), item.testCount,
    item.preparation, item.inclusions, item.requiresSlot, item.audience ?? null]);
}

export function cityCatalogue(city: string, facilities: HealthFacility[], items: HealthItem[]) {
  const centres = facilities.filter(facility => healthFacilityServesCity(facility, city));
  const centreIds = new Set(centres.map(facility => facility.id));
  const grouped = new Map<string, HealthItem[]>();
  for (const item of items) {
    if (!centreIds.has(item.facilityId)) continue;
    const key = offeringKey(item);
    const group = grouped.get(key);
    if (group) group.push(item);
    else grouped.set(key, [item]);
  }
  const offerings = new Map<string, CityOffering>();
  for (const [key, offers] of grouped) {
    offers.sort((a, b) => a.price - b.price || a.id.localeCompare(b.id));
    offerings.set(key, { key, offers, item: offers[0], varies: offers.some(offer => offer.price !== offers[0].price) });
  }
  return { centres, offerings };
}
export type CityCatalogue = ReturnType<typeof cityCatalogue>;

export function visitOptions(model: CityCatalogue, keys: string[]): VisitOption[] {
  if (!keys.length) return [];
  return model.centres.flatMap(facility => {
    const items: HealthItem[] = [];
    for (const key of keys) {
      const item = model.offerings.get(key)?.offers.find(offer => offer.facilityId === facility.id && Number.isFinite(offer.price) && offer.price >= 0);
      if (!item) return [];
      items.push(item);
    }
    return [{ facility, items, total: cartTotal(items) }];
  }).sort((a, b) => a.total - b.total || a.facility.name.localeCompare(b.facility.name));
}

export function packageCovers(pkg: HealthItem | undefined, offering: CityOffering) {
  return Boolean(pkg && offering.offers.some(offer => offer.facilityId === pkg.facilityId && pkg.includedTestIds.includes(offer.id)));
}

// Report every displaced choice before committing a package replacement.
export function planAddition(model: CityCatalogue, keys: string[], offering: CityOffering) {
  const { key, item } = offering;
  let next = [...keys];
  const displaced: string[] = [];
  const covered: string[] = [];
  if (next.includes(key)) return { keys: next, displaced, covered };
  if (item.kind === "package") {
    next = keys.filter(previous => {
      const existing = model.offerings.get(previous)!;
      if (packageCovers(item, existing)) { covered.push(existing.item.name); return false; }
      if (existing.item.kind === "package" || !existing.offers.some(offer => offer.facilityId === item.facilityId)) {
        displaced.push(existing.item.name); return false;
      }
      return true;
    });
  } else {
    const pkg = keys.map(value => model.offerings.get(value)?.item).find(entry => entry?.kind === "package");
    if (packageCovers(pkg, offering)) return { keys, displaced, covered, error: `${item.name} is included in your package.` };
  }
  next.push(key);
  if (!visitOptions(model, next).length) return { keys, displaced, covered, error: `${item.name} needs a separate visit. No centre offers it together with everything in your cart.` };
  return { keys: next, displaced, covered };
}
