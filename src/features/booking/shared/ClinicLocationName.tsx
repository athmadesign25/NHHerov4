import Image from "next/image";
import styles from "./ClinicLocationName.module.css";

/** Matches the explicitly named clinics already identified in discovery. */
export function isOneClinicLocation(location: string) {
  return /\bclinics?\b/i.test(location);
}

/** Use the supplied ONE artwork unchanged throughout the booking journey. */
export function ClinicBadge({ location }: { location: string }) {
  if (!isOneClinicLocation(location)) return null;

  return <span className={styles.badge} role="img" aria-label="Narayana ONE clinic" data-one-clinic-badge>
    <Image className={styles.wordmark} src="/icons/doctor-card/one-logo.svg" width={37} height={13} sizes="37px" alt="" unoptimized />
  </span>;
}

/** Place the identity first, including when a narrow location label truncates. */
export default function ClinicLocationName({ location, truncate = false, className = "" }: {
  location: string;
  truncate?: boolean;
  className?: string;
}) {
  return <span className={`${styles.location} ${truncate ? styles.truncate : ""} ${className}`} data-clinic-location>
    <ClinicBadge location={location} />
    <span className={styles.name}>{location}</span>
  </span>;
}
