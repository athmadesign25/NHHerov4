import { useEffect, useRef, type KeyboardEvent } from "react";
import styles from "./BirthDatePicker.module.css";

type Props = {
  label: string;
  min: number;
  max: number;
  value: number;
  names?: string[];
  onChange: (value: number) => void;
};

export default function BirthDateWheel({ label, min, max, value, names, onChange }: Props) {
  const wheel = useRef<HTMLDivElement>(null);
  const rowHeight = () => wheel.current?.firstElementChild?.getBoundingClientRect().height ?? 0;
  const format = (number: number) => names?.[number - 1] ?? String(number);
  useEffect(() => {
    const el = wheel.current;
    const height = rowHeight();
    if (el && height && Math.round(el.scrollTop / height) !== value - min) {
      el.scrollTop = (value - min) * height;
    }
  }, [value, min, max]);

  const move = (number: number) => {
    const next = Math.min(max, Math.max(min, number));
    if (wheel.current) wheel.current.scrollTop = (next - min) * rowHeight();
    onChange(next);
  };
  const handleKey = (event: KeyboardEvent) => {
    const destinations: Record<string, number> = {
      ArrowUp: value + 1, ArrowDown: value - 1, Home: min, End: max,
      PageUp: value + 10, PageDown: value - 10,
    };
    if (event.key in destinations) {
      event.preventDefault();
      move(destinations[event.key]);
    }
  };

  return <div ref={wheel} className={styles.wheel} role="spinbutton" tabIndex={0}
    aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}
    aria-valuetext={format(value)} onKeyDown={handleKey} data-lenis-prevent
    onScroll={event => {
      const height = rowHeight();
      if (!height) return;
      const next = Math.min(max, Math.max(min, min + Math.round(event.currentTarget.scrollTop / height)));
      if (next !== value) onChange(next);
    }}>
    {Array.from({ length: max - min + 1 }, (_, index) => min + index).map(number =>
      <span key={number} aria-hidden="true" data-selected={number === value || undefined}
        onClick={() => move(number)}>{format(number)}</span>
    )}
  </div>;
}
