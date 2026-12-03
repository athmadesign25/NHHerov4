const collection = "/images/clinical-library/nh-palette/";

// The clinical library supplies a portrait crop alongside each wide hero photograph.
export function clinicalCardImage(src: string) {
  return src.startsWith(collection) && !src.startsWith(collection + "cards/")
    ? collection + "cards/" + src.slice(collection.length)
    : src;
}

// These libraries share source data with pages that use the original photography.
export function warmClinicalImage(src: string, crop: "hero" | "card") {
  if (!src.startsWith(collection)) return src;
  const name = src.slice(collection.length);
  return collection + (crop === "card" ? "warm/cards/" : "warm/") + name;
}
