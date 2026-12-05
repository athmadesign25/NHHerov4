import DirectionsPill from "@/components/ui/DirectionsPill";
import { getDesign16HospitalPreview } from "@/features/search/design16HospitalPreview";

export default function HospitalDirections({ location, distanceKm, className }: {
  location: string;
  distanceKm?: number;
  className?: string;
}) {
  const travel = getDesign16HospitalPreview(location);
  if (!travel) return null;
  return <DirectionsPill location={location} destination={travel.directionsDestination ?? location}
    distanceKm={distanceKm ?? travel.distanceKm} className={className} />;
}
