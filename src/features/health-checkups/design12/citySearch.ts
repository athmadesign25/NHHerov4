import type { HealthItem } from "../catalog";
import { healthCardContent } from "../healthCardContent";
import { matchesHealthQuery } from "../healthDiscovery";

export interface CatalogueGroup {
  id: string;
  kind: HealthItem["kind"];
  label: string;
  items: HealthItem[];
}

const normalized = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const canonical = (value: string) => normalized(value) === "cbc" ? "complete blood count" : normalized(value);

function matchesName(name: string, term: string) {
  const parenthetical = [...name.matchAll(/\(([^()]+)\)/g)].map(match => match[1]);
  return [name, ...parenthetical, name.replace(/\s*\([^()]*\)\s*$/, "")].some(part => canonical(part) === term);
}

/** Keep verified package membership separate from ordinary text matches. */
export function citySearchGroups(items: HealthItem[], query: string, sourceTests: readonly HealthItem[]): CatalogueGroup[] {
  const text = query.trim();
  const term = canonical(text);
  const exact: HealthItem[] = [];
  const otherTests: HealthItem[] = [];
  const packages: HealthItem[] = [];
  const includes: HealthItem[] = [];
  const linkedTests = new Map(sourceTests.filter(test => term && test.kind === "test" && matchesName(test.name, term))
    .map(test => [test.id, test.facilityId]));
  for (const item of items) {
    if (term && item.kind === "test" && matchesName(item.name, term)) {
      exact.push(item);
      continue;
    }
    if (term && item.kind === "package") {
      const verified = item.includedTestIds.some(id => linkedTests.get(id) === item.facilityId)
        || item.inclusions.some(name => matchesName(name, term))
        || healthCardContent(item).groups.some(group => matchesName(group.name, term));
      if (verified) {
        includes.push(item);
        continue;
      }
    }
    if (!text || matchesHealthQuery(item, text)) (item.kind === "package" ? packages : otherTests).push(item);
  }
  const tests: CatalogueGroup = { id: "lab-tests", kind: "test", label: "Lab tests", items: [...exact, ...otherTests] };
  const general: CatalogueGroup = { id: "health-packages", kind: "package", label: "Health packages", items: packages };
  const covered: CatalogueGroup = { id: packages.length ? "packages-including-test" : "health-packages", kind: "package",
    label: `Packages that include ${term === "complete blood count" ? "CBC" : text}`, items: includes };
  return (exact.length || includes.length ? [tests, covered, general] : [general, tests]).filter(group => group.items.length);
}
