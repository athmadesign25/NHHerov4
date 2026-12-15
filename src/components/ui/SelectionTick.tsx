import styles from "./SelectionTick.module.css";

/** Decorative artwork. The enclosing input or option owns the accessible state. */
export default function SelectionTick({ selected, className = "" }: { selected: boolean; className?: string }) {
  return (
    <svg className={`${styles.tick} ${className}`} data-tick-checked={selected} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="m4 12 5 5L20 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
