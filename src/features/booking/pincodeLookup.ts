export function isValidPincode(value: unknown): value is string {
  return typeof value === "string" && /^[1-9]\d{5}$/.test(value);
}

/** Accept only an Indian postcode, never a nearby result from another country. */
export function pincodeFromGeocoder(data: unknown): string | null {
  if (!data || typeof data !== "object" || !("features" in data) || !Array.isArray(data.features)) return null;
  for (const feature of data.features) {
    if (!feature || typeof feature !== "object" || !("properties" in feature)) continue;
    const properties = feature.properties;
    if (!properties || typeof properties !== "object") continue;
    if ("countrycode" in properties && typeof properties.countrycode === "string" && properties.countrycode.toUpperCase() === "IN" && "postcode" in properties && isValidPincode(properties.postcode)) return properties.postcode;
  }
  return null;
}
