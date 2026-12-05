import type { ReactNode } from "react";
import styles from "./OrganSystemChipsCarousel.module.css";

interface Props {
  label: string;
  title?: string;
  icon?: ReactNode;
  selected: boolean;
  onClick: () => void;
}

export default function MiniFilterChip({ label, title, icon, selected, onClick }: Props) {
  return (
    <button type="button" className={`${styles.miniPillBtn} ${selected ? styles.miniPillBtnActive : ""}`}
      aria-pressed={selected} title={title} onClick={onClick}>
      <span className={styles.miniPillCircle} aria-hidden="true">
        {icon ?? <span className={styles.miniAllDotGrid}><span /><span /><span /><span /></span>}
      </span>
      <span className={styles.miniPillLabel}>{label}</span>
    </button>
  );
}
