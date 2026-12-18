import { DEFAULT_HEALTH_DESIGN } from "@/features/health-checkups/healthDesigns";
export type HealthCatalogueType = "test" | "package";

export function catalogueTypeFromTab(tab: string | null): HealthCatalogueType | undefined {
  if (tab === "tests") return "test";
  if (tab === "packages") return "package";
}

export function catalogueTab(type: HealthCatalogueType) {
  return type === "test" ? "tests" : "packages";
}

export function healthCatalogueEntry(type?: HealthCatalogueType, context?: { q?: string; location?: string; item?: string; hospital?: string }) {
  const query = new URLSearchParams({ design: DEFAULT_HEALTH_DESIGN });
  if (type) query.set("tab", catalogueTab(type));
  for (const [key, value] of Object.entries(context ?? {})) {
    if (value?.trim() && !(key === "location" && value === "All")) query.set(key, value.trim());
  }
  return `/health-checkups?${query}`;
}
