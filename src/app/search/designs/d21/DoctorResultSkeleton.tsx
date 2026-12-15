import styles from "./DoctorResultSkeleton.module.css";

export default function DoctorResultSkeleton() {
  return <div className={styles.card} aria-hidden="true">
    <div className={styles.identity}>
      <div className={styles.photo}/>
      <div className={styles.details}><span/><span/><span/></div>
    </div>
    <div className={styles.booking}>
      <span className={styles.hospital}/><span className={styles.availability}/>
      <div className={styles.slots}><span/><span/></div>
      <div className={styles.footer}><span/><span/></div>
    </div>
  </div>;
}
