import type { CaseMilestone } from "@/data/caseStudies";
import styles from "./CaseTimeline.module.css";

export default function CaseTimeline({ milestones }: { milestones: CaseMilestone[] }) {
  return (
    <div className={styles.timeline}>
      <ol className={styles.track} aria-label="Clinical milestones">
        {milestones.map(([when, event, title]) => (
          <li key={when} className={styles.step}>
            <span className={styles.marker} aria-hidden="true" />
            <strong>{when}</strong>
            <span>{title && <b className={styles.eventTitle}>{title}</b>}{event}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
