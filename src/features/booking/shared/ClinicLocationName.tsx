import type { ReactNode } from "react";
import styles from "./ClinicLocationName.module.css";

export { isOneClinicLocation } from "@/features/search/clinicLocations";

/** Booking location labels stay plain; ONE branding belongs to profile photo tags. */
export default function ClinicLocationName({ location, truncate = false, className = "", directions }: {
  location: string;
  truncate?: boolean;
  className?: string;
  directions?: ReactNode;
}) {
  if (directions) {
    const lastSpace = location.lastIndexOf(" ");
    return <span data-clinic-location className={`${styles.location} ${className}`}>
      {location.slice(0, lastSpace + 1)}<span className={styles.ending}>{location.slice(lastSpace + 1)}{directions}</span>
    </span>;
  }
  return <span className={`${styles.location} ${truncate ? styles.truncate : ""} ${className}`} data-clinic-location>
    <span className={styles.name}>{location}</span>
  </span>;
}
