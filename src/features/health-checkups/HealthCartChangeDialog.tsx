import type { HealthItem } from "./catalog";
import type { HealthDesign } from "./healthDesigns";
import HealthDialog from "./HealthDialog";
import styles from "./HealthCheckups.module.css";

type Change =
  | { kind: "centre"; name: string; count: number }
  | { kind: "package"; current: HealthItem; next: HealthItem; hasExtraTests: boolean; message?: string; design: HealthDesign };

export default function HealthCartChangeDialog({ change, onKeep, onConfirm }: { change: Change; onKeep: () => void; onConfirm: () => void }) {
  const centre = change.kind === "centre";
  const title = centre ? "Change your centre?" : change.design === "8" ? `Switch to ${change.next.name}?` : "Replace your package?";
  return <HealthDialog title={title} onClose={onKeep}>
    <p className={styles.dialogSub}>{centre
      ? <>Changing to {change.name} will remove {change.count} {change.count === 1 ? "item" : "items"} from your cart. Packages and prices vary by centre.</>
      : change.design === "8"
        ? <>This will replace {change.current.name} in your cart. {change.message ?? (change.hasExtraTests && "Any lab tests you added separately will stay in your cart.")}</>
        : <>Replace {change.current.name} with {change.next.name}? Your additional tests stay selected unless they’re already included in the new package.</>}</p>
    <div className={styles.modalActions}>
      <button type="button" className={styles.textButton} onClick={onKeep}>{centre ? "Keep selection" : "Keep current package"}</button>
      <button type="button" className={styles.primary} onClick={onConfirm}>{centre ? "Change centre" : change.design === "8" ? "Switch package" : "Replace package"}</button>
    </div>
  </HealthDialog>;
}
