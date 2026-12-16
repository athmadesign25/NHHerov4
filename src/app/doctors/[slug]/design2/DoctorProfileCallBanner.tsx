
import clinical from "@/components/ui/ClinicalAtAGlanceCard.module.css";
import styles from "./DoctorProfileCallBanner.module.css";
import CallIcon from "@/components/ui/icons/CallIcon";

export default function DoctorProfileCallBanner() {
  return <div role="region" className={`${clinical.actionStripContainer} ${styles.banner}`} aria-label="Appointment booking support">
    <div className={clinical.labelGroup}>
      <h3 className={clinical.bannerTitle}>Need help with booking?</h3>
      <span className={clinical.stripDivider} aria-hidden>•</span>
      <p className={clinical.stripText}>Our team can help you plan your visit.</p>
    </div>
    <div className={clinical.buttonGroup}>
      <a className={`${clinical.checkConsultBtn} ${styles.call}`} href="tel:08067506836" aria-label="Call 08067506836 to book an appointment">
        <CallIcon className={styles.phone} aria-hidden /><span>08067506836</span>
      </a>
    </div>
  </div>;
}
