import ExecutiveIcon from "@/features/booking/components/ExecutiveIcon";
import styles from "./DoctorCardTags.module.css";

/** Corner tabs share one footprint across desktop and mobile, outside card flow. */
export default function DoctorCardTags({ executive, previouslyBooked }: { executive?: boolean; previouslyBooked?: boolean }) {
  if (!executive && !previouslyBooked) return null;
  return <div className={styles.corner} data-doctor-card-tags>
    {executive && <span className={`${styles.tag} ${styles.executive}`}><ExecutiveIcon />Executive</span>}
    {previouslyBooked && <span className={`${styles.tag} ${styles.booked}`}>Previously booked</span>}
  </div>;
}
