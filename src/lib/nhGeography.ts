// Hub coordinates for geolocation distance calculations
export const NH_HUB_COORDINATES: Record<string, { lat: number; lon: number }> = {
  "Bangalore": { lat: 12.9716, lon: 77.5946 },
  "Delhi NCR": { lat: 28.6139, lon: 77.2090 },
  "Kolkata": { lat: 22.5726, lon: 88.3639 },
  "Mumbai": { lat: 19.0760, lon: 72.8777 },
  "Jaipur": { lat: 26.9124, lon: 75.7873 },
  "Ahmedabad": { lat: 23.0225, lon: 72.5714 },
  "Mysore": { lat: 12.2958, lon: 76.6394 },
  "Guwahati": { lat: 26.1445, lon: 91.7362 },
  "Shimoga": { lat: 13.9299, lon: 75.5681 },
};

/**
 * Calculates Haversine distance in kilometers between two geographic coordinates.
 */
export function calculateHaversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Determines closest NH hub from geographic coordinates.
 */
export function findClosestNHHub(lat: number, lon: number, centres = NH_HUB_COORDINATES): { hub: string; distanceKm: number } {
  let closestHub = "Bangalore";
  let minDistance = Infinity;

  for (const [hub, coords] of Object.entries(centres)) {
    const dist = calculateHaversineKm(lat, lon, coords.lat, coords.lon);
    if (dist < minDistance) {
      minDistance = dist;
      closestHub = hub;
    }
  }

  return { hub: closestHub, distanceKm: minDistance };
}
