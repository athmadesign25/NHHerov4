import type { MouseEventHandler } from "react";
import { Plus } from "lucide-react";
import styles from "./design8/HealthCartSheet.module.css";

export default function HealthAddMoreButton({ onClick }: { onClick: MouseEventHandler<HTMLButtonElement> }) {
  return <button type="button" className={styles.addMore} onClick={onClick}>
    <Plus aria-hidden />
    <span>Add more tests or packages</span>
  </button>;
}
