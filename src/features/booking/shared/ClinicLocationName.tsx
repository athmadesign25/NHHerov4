import styles from "./ClinicLocationName.module.css";

export { isOneClinicLocation } from "@/features/search/clinicLocations";

/** Booking location labels stay plain; ONE branding belongs to profile photo tags. */
export default function ClinicLocationName({ location, truncate = false, className = "" }: {
  location: string;
  truncate?: boolean;
  className?: string;
}) {
  return <span className={`${styles.location} ${truncate ? styles.truncate : ""} ${className}`} data-clinic-location>
    <span className={styles.name}>{location}</span>
  </span>;
}
