/** Listing interaction previews share the latest directory and booking context. */
export const LISTING_PREVIEWS = [
  { value: "a", label: "Design A" },
  { value: "1", label: "With dim" },
  { value: "2", label: "Without dim" },
] as const;

export type ListingPreview = typeof LISTING_PREVIEWS[number]["value"];

export const LISTING_PAGE_PREVIEWS = [
  { value: "v1", label: "V1" },
  { value: "classic", label: "Classic" },
  { value: "latest", label: "Latest" },
] as const;

export type ListingPagePreview = typeof LISTING_PAGE_PREVIEWS[number]["value"];

export function resolveListingPagePreview(value: string | null | undefined): ListingPagePreview {
  if (value === "classic") return "classic";
  if (value === "latest" || value === "review") return "latest";
  return "v1";
}

export function resolveListingPreview(value: string | null | undefined): ListingPreview {
  return value === "1" || value === "2" ? value : "a";
}
