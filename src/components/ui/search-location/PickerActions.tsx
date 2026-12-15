import styles from "./PickerActions.module.css";

interface Props {
  label: string;
  onApply: () => void;
  onClear?: () => void;
}

export default function PickerActions({ label, onApply, onClear }: Props) {
  return <footer className={styles.footer}>
    {onClear && <button type="button" className={styles.clear} onClick={onClear}>Clear all</button>}
    <button type="button" className={styles.apply} onClick={onApply}>{label}</button>
  </footer>;
}
