import TextSweepEffect from "@/features/hospital-directory/components/ui/TextSweepEffect";
import styles from "./FacilityProfile.module.css";

export default function FacilityHeading({ children, id, centered = false, description }: { children: string; id?: string; centered?: boolean; description?: string }) {
  const heading = <h2 className={styles.heading} data-centered={centered || undefined} id={id}>
    <TextSweepEffect words={[children]} finalColor="var(--facility-ink, var(--color-text))" />
  </h2>;
  return description ? <div className={styles.techHeader}>{heading}<p>{description}</p></div> : heading;
}
