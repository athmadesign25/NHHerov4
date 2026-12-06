import styles from "./DirectionsPill.module.css";

interface Props {
  location: string;
  destination: string;
  distanceKm?: number;
  className?: string;
}

export default function DirectionsPill({ location, destination, distanceKm, className = "" }: Props) {
  if (!destination.trim()) return null;
  const distance = typeof distanceKm === "number" && Number.isFinite(distanceKm) && distanceKm >= 0 ? distanceKm : undefined;
  const distanceLabel = distance === undefined ? undefined : `${distance.toLocaleString("en-IN", { maximumFractionDigits: 1 })} km`;
  const action = `Get directions to ${location || destination} (opens in a new tab)`;

  return <a className={`${styles.pill} ${className}`} data-hospital-directions data-distance-km={distance}
    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`}
    target="_blank" rel="noopener noreferrer" title="Get directions"
    aria-label={distanceLabel ? `${distanceLabel}. ${action}` : action}>
    {distanceLabel ?? "Get directions"}
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m10.6 2.6-8 8a2 2 0 0 0 0 2.8l8 8a2 2 0 0 0 2.8 0l8-8a2 2 0 0 0 0-2.8l-8-8a2 2 0 0 0-2.8 0Z" /><path d="M8.5 15v-4h7m-3-3 3 3-3 3" />
    </svg>
  </a>;
}
