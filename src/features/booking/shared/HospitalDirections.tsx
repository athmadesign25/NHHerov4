import { getDesign16HospitalPreview } from "@/features/search/design16HospitalPreview";
import styles from "./HospitalDirections.module.css";

/** Seeded preview kilometres; Maps opens the selected location, independently of booking. */
export default function HospitalDirections({ location, distanceKm, className = "" }: {
  location: string;
  distanceKm?: number;
  className?: string;
}) {
  const travel = getDesign16HospitalPreview(location);
  if (!travel) return null;
  const distance = distanceKm ?? travel.distanceKm;
  const label = `${distance.toLocaleString("en-IN", { maximumFractionDigits: 1 })} km`;
  return <a className={`${styles.pill} ${className}`} data-hospital-directions data-distance-km={distance}
    href={travel.directionsUrl} target="_blank" rel="noopener noreferrer" title="Get directions"
    aria-label={`${label}. Get directions to ${location} (opens in a new tab)`}>
    {label}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m10.6 2.6-8 8a2 2 0 0 0 0 2.8l8 8a2 2 0 0 0 2.8 0l8-8a2 2 0 0 0 0-2.8l-8-8a2 2 0 0 0-2.8 0Z" /><path d="M8.5 15v-4h7m-3-3 3 3-3 3" />
    </svg>
  </a>;
}
