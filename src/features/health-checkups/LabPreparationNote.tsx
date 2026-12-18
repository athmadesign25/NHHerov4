import { Info } from "lucide-react";
import type { HealthItem } from "./catalog";
import { labPreparation } from "./labPreparation";
import styles from "./HealthVisitDetails.module.css";

export default function LabPreparationNote({ item }: { item: HealthItem }) {
  const note = labPreparation(item);
  if (!note) return null;
  return <div className={styles.preparationNote}><Info aria-hidden /><span>{note}</span></div>;
}
