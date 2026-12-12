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
  { id: "10", label: "Design 10 · Centred cart", description: "Open the cart as a centred booking modal" },
] as const;

export type HealthDesign = (typeof HEALTH_DESIGNS)[number]["id"];

export function isHealthCatalogueDesign(design: HealthDesign): design is "8" | "9" | "10" {
  return design === "8" || design === "9" || design === "10";
}

export const DEFAULT_HEALTH_DESIGN: HealthDesign = "8";

/** Only explicit preview IDs override the current design, on listing and detail routes. */
export function resolveHealthDesign(value: string | string[] | null | undefined): HealthDesign {
  return HEALTH_DESIGNS.find(design => design.id === value)?.id ?? DEFAULT_HEALTH_DESIGN;
}
