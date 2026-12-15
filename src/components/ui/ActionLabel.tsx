import type { ReactNode } from "react";
import styles from "./ActionLabel.module.css";

export default function ActionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={className ? `${styles.label} ${className}` : styles.label}>{children}</span>;
}
