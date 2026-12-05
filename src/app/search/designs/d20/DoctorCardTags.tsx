import { History } from "lucide-react";
import ExecutiveIcon from "@/features/booking/components/ExecutiveIcon";
import styles from "./DoctorCardTags.module.css";

function ExecutiveBadge() {
  return <span className={styles.executive}><ExecutiveIcon />Executive</span>;
}

/** Reserve the part of the first mobile identity line occupied by the Executive badge. */
export function DoctorCardTagClearance() {
  return <span className={styles.clearance} data-doctor-card-tag-clearance aria-hidden="true"><ExecutiveBadge /></span>;
}

export function PreviouslyConsultedPill({ besideName = false }: { besideName?: boolean }) {
  return <>
    {besideName && <span className={styles.nameGap}> </span>}
    <span className={styles.consulted}><History aria-hidden="true" />Previously consulted</span>
  </>;
}

export default function DoctorCardTags() {
  return <div className={styles.clip} data-doctor-card-tags-clip>
    <div className={styles.corner} data-doctor-card-tags><ExecutiveBadge /></div>
  </div>;
}
