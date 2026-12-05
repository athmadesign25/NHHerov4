import type { ReactNode } from "react";
import styles from "./BookingActionLabel.module.css";

export default function BookingActionLabel({ children }: { children: ReactNode }) {
  return <span className={styles.label}>{children}</span>;
}
