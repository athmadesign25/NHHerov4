import type { HealthItem } from "./catalog";

// Preview copy for explicitly labelled tests. A centre's instructions take
// precedence, including any specific fasting duration or collection time.
const notes = new Map([
  ["fasting-blood-sugar-fbs", "Fasting required"],
  ["insulin-fasting", "Fasting required"],
  ["75-gm-gtt-fasting-1hr-2hr-3hr", "Fasting required"],
  ["renal-package-2-rft-fasting", "Fasting required"],
  ["urine-for-sugar-fasting", "Fasting required"],
]);

export function labPreparation(item: HealthItem): string | undefined {
  if (item.kind !== "test") return;
  const supplied = item.preparation?.trim();
  if (supplied && !/confirm preparation instructions with the clinic/i.test(supplied)) return supplied;
  if (!item.slug) return;
  if (/^24-hours?-urine-/.test(item.slug)) {
    return "Collect the container and instructions from the lab before starting your 24-hour collection.";
  }
  return notes.get(item.slug);
}
