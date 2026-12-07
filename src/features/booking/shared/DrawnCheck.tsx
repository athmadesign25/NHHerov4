import styles from "./DrawnCheck.module.css";

/**
 * Success tick that draws itself in the way a tick is written — the short
 * stroke down, then the long stroke up — each time it mounts. Same shape and
 * proportions as Lucide's check, so it drops in wherever `<Check />` was;
 * colour comes from `currentColor` and size from `size` or the parent's CSS.
 * Lucide's own path starts at the top-right end, which animates backwards.
 * Reduced motion shows the finished tick at once.
 */
export default function DrawnCheck({ size = 24, strokeWidth = 2, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg className={className ? `${styles.check} ${className}` : styles.check} width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path pathLength="1" d="M4 12l5 5L20 6" />
    </svg>
  );
}
