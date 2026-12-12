import SelectionTick from "./SelectionTick";
import styles from "./SelectionMark.module.css";

/** The enclosing toggle or option owns the accessible name and checked state. */
export default function SelectionMark({ selected, round = false }: { selected: boolean; round?: boolean }) {
  return <span className={styles.mark} data-selected={selected || undefined} data-round={round || undefined} aria-hidden>
    <SelectionTick selected={selected} />
  </span>;
}
