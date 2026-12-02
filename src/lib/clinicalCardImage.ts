// The clinical library supplies a portrait crop alongside each wide hero photograph.
export function clinicalCardImage(src: string) {
  const collection = "/images/clinical-library/nh-palette/";
  return src.startsWith(collection) && !src.startsWith(collection + "cards/")
    ? collection + "cards/" + src.slice(collection.length)
    : src;
}
