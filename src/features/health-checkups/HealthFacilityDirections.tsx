import DirectionsPill from "@/components/ui/DirectionsPill";
import type { HealthFacility } from "./catalog";

export default function HealthFacilityDirections({ facility }: { facility: HealthFacility }) {
  const destination = facility.address?.trim() || `${facility.name}, ${facility.city}`;
  return <DirectionsPill location={facility.name} destination={destination} distanceKm={facility.distanceKm} />;
}
