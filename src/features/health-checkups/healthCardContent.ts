import capturedContent from "@/data/health-checkups/card-content.json";
import type { HealthItem } from "./catalog";
import type { HealthTestGroup } from "./healthDetailTypes";

interface CardContent { originalPrice?: number; catalogueName?: string; testGroups?: HealthTestGroup[]; sampleRequired?: string[] }
const content: Record<string, CardContent> = capturedContent as Record<string, CardContent>;

export function originalItemPrice(item: HealthItem) {
  const price = item.originalPrice ?? content[item.id]?.originalPrice;
  return price !== undefined && Number.isFinite(price) && price > item.price ? price : undefined;
}

export function healthCardContent(item: HealthItem) {
  const source = content[item.id];
  const groups = [item.includedTests, item.details?.profileTestGroups, source?.testGroups, item.details?.testGroups].find(value => value?.length)
    ?? (item.kind === "test" ? [{ name: item.name, parameters: [] }] : []);
  // Show source-authored facts only. A blank field is not a clinical promise.
  const samples = [...new Set((item.details?.sampleRequired ?? source?.sampleRequired ?? []).map(value => value.trim()).filter(Boolean))];
  const highlights = [...new Set(groups.map(group => group.name.trim()).filter(name => name && name.toLowerCase() !== item.name.toLowerCase()))].slice(0, 3);
  return {
    originalPrice: originalItemPrice(item),
    groups,
    samples,
    highlights,
    preparation: item.preparation.trim(),
    reportTime: item.reportTime.trim(),
    testCount: groups.length || undefined,
    catalogueName: source?.catalogueName ?? item.name,
  };
}

export const HEALTH_CATEGORIES = [
  { id: "all", label: "All", tone: "mint" },
  { id: "general", label: "General health", tone: "mint" },
  { id: "women", label: "Women’s health", tone: "rose" },
  { id: "men", label: "Men’s health", tone: "violet" },
  { id: "senior", label: "Senior care", tone: "amber" },
  { id: "diabetes", label: "Diabetes", tone: "amber" },
  { id: "heart", label: "Heart health", tone: "rose" },
  { id: "thyroid", label: "Thyroid", tone: "violet" },
  { id: "vitamins", label: "Vitamins", tone: "amber" },
  { id: "kidney", label: "Kidney health", tone: "mint" },
] as const;
export type HealthCategory = typeof HEALTH_CATEGORIES[number]["id"];

const testArtwork: Partial<Record<HealthCategory, string>> = {
  diabetes: "Diabetology", heart: "Cardiac Science", kidney: "Nephrology", thyroid: "Thyroid", women: "Gynaecology",
};

export function healthTestArtwork(category: HealthCategory | undefined) {
  const icon = category && testArtwork[category];
  return `/Specialities icons/${icon ?? "Lab test default icon"}.svg`;
}

/** Discovery labels only, never used to infer age/gender eligibility. */
export function healthCategories(item: HealthItem): HealthCategory[] {
  const name = `${healthCardContent(item).catalogueName} ${item.name}`.toLowerCase();
  const ids: HealthCategory[] = [];
  if (/\bfemale\b|\bwom[ae]n\b|maternal|pregnancy|antenatal/.test(name)) ids.push("women");
  if (/\bmale\b|\bmen\b/.test(name)) ids.push("men");
  if (/senior|elderly|geriatric/.test(name)) ids.push("senior");
  if (/diabet|hba1c|glucose|glycosylated/.test(name)) ids.push("diabetes");
  if (/cardiac|heart|lipid|apolipoprotein|cholesterol/.test(name)) ids.push("heart");
  if (/thyroid|\btsh\b/.test(name)) ids.push("thyroid");
  if (/vitamin/.test(name)) ids.push("vitamins");
  if (/kidney|renal|creatinine|urea/.test(name)) ids.push("kidney");
  if (item.kind === "package" && !ids.length) ids.push("general");
  return ids;
}

export function healthCardTone(item: HealthItem) {
  const category = healthCategories(item)[0];
  if (category) return HEALTH_CATEGORIES.find(value => value.id === category)?.tone ?? "mint";
  const index = [...item.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 4;
  return ["mint", "rose", "violet", "amber"][index];
}

/** Reuse the landing-page artwork where its subject matches the catalogue item. */
export function matchingPackageArtwork(item: HealthItem) {
  const categories = healthCategories(item);
  if (categories.includes("heart")) return "/healthy-heart-package-2.png";
  if (categories.includes("diabetes")) return "/health-packages/diabetes.png";
  if (categories.includes("thyroid")) return "/health-packages/thyroid.png";
  if (/bone|calcium|vitamin d/i.test(item.name)) return "/bone-health-package.png";
  if (item.image && item.image !== "/health-checkups/source/244d0a7c43bfee93d416c289.webp") return item.image;
  if (categories.includes("senior")) return "/Health Checkup/Senior Citizen.png";
  if (categories.includes("women")) return "/Health Checkup/Master health.png";
  if (categories.includes("men")) return "/Health Checkup/Men's health.png";
}

export function healthPackageArtwork(item: HealthItem) {
  return matchingPackageArtwork(item) ?? "/Health Checkup/Basic health.png";
}
