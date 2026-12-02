import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./FacilityProfile.module.css";

interface Props {
  index: number;
  count: number;
  label: string;
  select: (index: number) => void;
}

export default function PhotoControls({ index, count, label, select }: Props) {
  if (count < 2) return null;
  return <div className={styles.controls} role="group" aria-label={label}>
    <button type="button" aria-label={`Previous ${label}`} onClick={() => select((index + count - 1) % count)}><ChevronLeft /></button>
    <span aria-live="polite">{index + 1} / {count}</span>
    <button type="button" aria-label={`Next ${label}`} onClick={() => select((index + 1) % count)}><ChevronRight /></button>
  </div>;
}
