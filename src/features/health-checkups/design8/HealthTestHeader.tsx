import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { HealthItem } from "../catalog";
import { HEALTH_CATEGORIES, healthCategories, healthTestArtwork } from "../healthCardContent";
import styles from "./HealthVisitPlan.module.css";

export default function HealthTestHeader({ compact, href, item, titleId, previouslyBooked, onDetails, detailsLabel }: {
  href: string;
  item: HealthItem;
  titleId: string;
  previouslyBooked: boolean;
  onDetails: () => void;
  detailsLabel?: string;
  compact?: boolean;
}) {
  const focusId = healthCategories(item)[0];
  const focus = HEALTH_CATEGORIES.find(category => category.id === focusId);

  return <header className={styles.testHeader} data-tone={focus?.tone}>
    <Link href={href} className={styles.testDetail}
      aria-label={`${detailsLabel ?? "View details"} for ${item.name}`}
      onNavigate={event => { event.preventDefault(); onDetails(); }}>
      <span className={styles.testIllustration} aria-hidden="true">
        <Image src={healthTestArtwork(focusId)} alt="" width={48} height={48} />
      </span>
      <div className={styles.testIdentity}>
        {focus && <p className={styles.focusLabel}>{focus.label}</p>}
        <h3 id={titleId}>{compact ? item.name.replace(/\s+([,)])/g, "$1") : item.name}</h3>
        {previouslyBooked && <p className={styles.meta}>Booked before</p>}
      </div>
      <span className={styles.testDetailsHint} aria-hidden="true">{compact ? <ChevronRight size="1em" /> : detailsLabel ?? "Details"}</span>
    </Link>
  </header>;
}
