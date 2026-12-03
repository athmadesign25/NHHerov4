import TextSweepEffect from "@/features/hospital-directory/components/ui/TextSweepEffect";
import styles from "./FacilityProfile.module.css";

export default function FacilityHeading({ children, id, centered = false }: { children: string; id?: string; centered?: boolean }) {
  return <h2 className={styles.heading} data-centered={centered || undefined} id={id}>
    <TextSweepEffect words={[children]} finalColor="var(--facility-ink, var(--color-text))" />
  </h2>;
}
