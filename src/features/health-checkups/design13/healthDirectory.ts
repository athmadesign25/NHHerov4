import type { HealthItem } from "../catalog";
import { HEALTH_CATEGORIES, healthCategories } from "../healthCardContent";

const collator = new Intl.Collator("en-IN", { sensitivity: "base", numeric: true });
const familiarTests = [/complete blood count|\bcbc\b/i, /\bhba1c\b/i, /\bferritin\b/i, /^ldl cholesterol$/i, /^fasting glucose$/i, /^tsh$/i];

export function testInitial(item: HealthItem) {
  return item.name.trim().match(/^[a-z]/i)?.[0].toUpperCase() ?? "#";
}

export function healthDirectory(items: readonly HealthItem[]) {
  const tests = items.filter(item => item.kind === "test").sort((a, b) => Number(testInitial(a) === "#") - Number(testInitial(b) === "#") || collator.compare(a.name, b.name));
  const packages = items.filter(item => item.kind === "package");
  const focusIds = new Set(packages.flatMap(healthCategories));
  const topics = HEALTH_CATEGORIES.filter(topic => focusIds.has(topic.id));
  const preferred = familiarTests.flatMap(pattern => tests.find(test => pattern.test(test.name)) ?? []);
  const examples = [...new Set([...preferred, ...tests.filter(test => test.name.length <= 24), ...tests])].slice(0, 2);
  const letters = [...new Set(tests.map(testInitial))].sort((a, b) => Number(a === "#") - Number(b === "#") || collator.compare(a, b));
  return { tests, packages, examples, topics, letters };
}
