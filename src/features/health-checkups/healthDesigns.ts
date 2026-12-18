/** Add future listing previews here; the switcher grows without widening the FAB. */
export const HEALTH_DESIGNS = [
  { id: "1", label: "Design 1", description: "Original" },
  { id: "2", label: "Design 2", description: "Compare & choose" },
  { id: "3", label: "Design 3", description: "Browse by centre" },
  { id: "4", label: "Design 4", description: "Discover your checkup" },
  { id: "5", label: "Design 5", description: "Compact discovery" },
  { id: "6", label: "Design 6", description: "Landing-inspired cards" },
  { id: "7", label: "Design 7 · Toolbar cart", description: "Cart in the catalogue toolbar" },
  { id: "8", label: "Design 8 · Checkup catalogue", description: "Browse packages and tests with a live cart" },
  { id: "9", label: "Design 9 · After dark", description: "Dark catalogue that turns light on scroll" },
  { id: "11", label: "Design 11 · One-page catalogue", description: "Browse packages and lab tests in sections" },
  { id: "12", label: "Design 12 · Browse by city", description: "City-wide packages and tests with centre selection at booking" },
  { id: "13", label: "Design 13 · Centre directory", description: "Lab tests A–Z and packages by health focus" },
  { id: "14", label: "Design 14 · Direct catalogue", description: "Browse this centre’s tests and packages directly" },
  { id: "15", label: "Design 15 · Packages first", description: "Compare packages by price and browse lab tests below" },
] as const;

export type HealthDesign = (typeof HEALTH_DESIGNS)[number]["id"];

export type UnitCatalogueDesign = "13" | "14" | "15";
export type CityCatalogueDesign = "12" | UnitCatalogueDesign;

export function isUnitCatalogueDesign(design: string | null | undefined): design is UnitCatalogueDesign {
  return design === "13" || design === "14" || design === "15";
}

export function isCityCatalogueDesign(design: string | null | undefined): design is CityCatalogueDesign {
  return design === "12" || isUnitCatalogueDesign(design);
}

export function isHealthCatalogueDesign(design: HealthDesign): design is "8" | "9" | "11" | CityCatalogueDesign {
  return design === "8" || design === "9" || design === "11" || isCityCatalogueDesign(design);
}

export const DEFAULT_HEALTH_DESIGN: HealthDesign = "15";

/** Only explicit preview IDs override the current design, on listing and detail routes. */
export function resolveHealthDesign(value: string | string[] | null | undefined): HealthDesign {
  if (value === "10") return "8";
  return HEALTH_DESIGNS.find(design => design.id === value)?.id ?? DEFAULT_HEALTH_DESIGN;
}

export type HealthCartLayout = "drawer" | "centred";

/** Old Design 10 links open the light catalogue with the centred cart. */
export function resolveCartPreview(params: Pick<URLSearchParams, "getAll" | "has">): HealthCartLayout | undefined {
  const layouts = params.getAll("cartPreview");
  if (layouts.length === 1 && (layouts[0] === "drawer" || layouts[0] === "centred")) return layouts[0];
  const designs = params.getAll("design");
  if (designs.length === 1 && designs[0] === "10") return "centred";
  return params.has("design") ? "drawer" : undefined;
}
