import ExecutiveIcon from "@/features/booking/components/ExecutiveIcon";
import styles from "./DoctorCardTags.module.css";

type Props = { executive?: boolean; previouslyBooked?: boolean };

function TagLabels({ executive, previouslyBooked }: Props) {
  return <>
    {previouslyBooked && <span className={`${styles.tag} ${styles.booked}`}>Previously booked</span>}
    {executive && <span className={`${styles.tag} ${styles.executive}`}><ExecutiveIcon />Executive</span>}
  </>;
}

/** An inaccessible sizing copy lets the first name line wrap around the corner. */
export function DoctorCardTagClearance(props: Props) {
  if (!props.executive && !props.previouslyBooked) return null;
  return <span className={`${styles.row} ${styles.clearance}`} data-doctor-card-tag-clearance aria-hidden="true"><TagLabels {...props} /></span>;
}

/** Clip only the corner tags, leaving card menus and focus rings free to overflow. */
export default function DoctorCardTags(props: Props) {
  if (!props.executive && !props.previouslyBooked) return null;
  return <div className={styles.clip} data-doctor-card-tags-clip>
    <div className={`${styles.row} ${styles.corner}`} data-doctor-card-tags><TagLabels {...props} /></div>
  </div>;
}
