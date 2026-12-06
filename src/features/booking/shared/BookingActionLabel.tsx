import type { ReactNode } from "react";
import styles from "./BookingActionLabel.module.css";

export default function BookingActionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={className ? `${styles.label} ${className}` : styles.label}>{children}</span>;
}
