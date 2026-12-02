import Image from "next/image";
import styles from "./ClinicBadge.module.css";

/** Only explicitly named clinics receive the clinic identity. */
export default function ClinicBadge({ location }: { location: string }) {
  if (!/\bclinics?\b/i.test(location)) return null;

  return <span className={styles.pill}>
    <Image src="/icons/doctor-card/one-logo.svg" alt="Narayana One clinic" width={37} height={13} sizes="28px" unoptimized />
  </span>;
}
