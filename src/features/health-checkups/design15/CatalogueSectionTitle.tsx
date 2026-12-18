import { MapPin } from "lucide-react";
import type { CatalogueGroup } from "../design12/citySearch";
import styles from "./CatalogueSectionTitle.module.css";

interface Props {
  headingId: string;
  group: CatalogueGroup;
  visitNote?: string;
}

export default function CatalogueSectionTitle({ headingId, group, visitNote }: Props) {
  return <header className={styles.header}>
    <h2 id={headingId} tabIndex={-1}>
      {group.label} <span>{group.items.length}</span>
    </h2>
    {visitNote && <p id={`${headingId}-visit`}><MapPin aria-hidden />{visitNote}</p>}
  </header>;
}
