import { History } from "lucide-react";
import styles from "./DoctorCardTags.module.css";

function ExecutiveBadge() {
  return <span className={styles.executive}>Executive</span>;
}

/** Reserve the part of the first mobile identity line occupied by the Executive badge. */
export function DoctorCardTagClearance() {
  return <span className={styles.clearance} data-doctor-card-tag-clearance aria-hidden="true"><ExecutiveBadge /></span>;
}

export function PreviouslyConsultedPill({ inHeading = false }: { inHeading?: boolean }) {
  return <>
    {inHeading && <span className={styles.nameGap}> </span>}
    <span className={inHeading ? `${styles.consulted} ${styles.headingBadge}` : styles.consulted}>
      <History aria-hidden="true" />Previously consulted
    </span>
  </>;
}

export default function DoctorCardTags() {
  return <div className={styles.clip} data-doctor-card-tags-clip>
    <div className={styles.corner} data-doctor-card-tags><ExecutiveBadge /></div>
  </div>;
}
