import type { KeyboardEventHandler } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import styles from "./AboutTimelineSection.module.css";

interface YearProps {
  year: string;
  index: number;
  active: boolean;
  position: MotionValue<number>;
  onSelect: () => void;
  onKeyDown: KeyboardEventHandler<HTMLButtonElement>;
}

export default function TimelineYear({ year, index, active, position, onSelect, onKeyDown }: YearProps) {
  const distance = useTransform(position, value => Math.abs(value - index));
  const scale = useTransform(distance, [0, 1, 3], [1, 0.48, 0.34]);
  const opacity = useTransform(distance, [0, 1, 3, 4], [1, 0.6, 0.32, 0.12]);

  return (
    <button type="button" role="tab" id={`timeline-${year}`} aria-selected={active}
      aria-controls="timeline-story" tabIndex={active ? 0 : -1}
      onClick={onSelect} onKeyDown={onKeyDown} className={styles.date}>
      <motion.span style={{ scale, opacity }}>{year}</motion.span>
    </button>
  );
}
