import type { ReactNode } from "react";
import { Check } from "lucide-react";
import BenefitIcon from "./BenefitIcon";
import BenefitTicketSurface from "./BenefitTicketSurface";
import styles from "./BenefitsDialog.module.css";

interface BenefitOfferCardProps {
  kind: "coupon" | "sponsorship";
  name: string;
  saving: string;
  description: string;
  mark?: ReactNode;
  selected: boolean;
  disabled: boolean;
  eligible?: boolean;
  onApply: () => void;
  onRemove: () => void;
}

export default function BenefitOfferCard({ kind, name, saving, description, mark, selected, disabled, eligible = true, onApply, onRemove }: BenefitOfferCardProps) {
  return <li className={styles.offer} data-kind={kind} data-selected={selected || undefined} data-unavailable={!eligible || undefined}>
    <BenefitTicketSurface />
    <div className={styles.offerHeader}>
      <div className={styles.offerCopy}>
        <span className={styles.offerMark}>
          {mark ?? (selected ? <span className={styles.offerApplied}><Check size={16} strokeWidth={3} aria-hidden /><span className={styles.srOnly}>Applied</span></span> : <BenefitIcon kind={kind} />)}
        </span>
        <h3 className={styles.offerTitle}><span>{name}{selected && mark && <span className={styles.srOnly}> — Applied</span>}</span></h3>
        <p className={styles.saving}>{saving}</p>
      </div>
      {selected
        ? <button className={styles.apply} type="button" disabled={disabled} aria-label={`Remove ${name}`} onClick={onRemove}>Remove</button>
        : <button className={styles.apply} type="button" disabled={disabled || !eligible} aria-label={`Apply ${name}`} onClick={onApply}>Apply</button>}
    </div>
    <div className={styles.offerDetails} data-benefit-tear>
      <p>{description}</p>
      {!eligible && <p className={styles.eligibility}>Not eligible for this payable amount</p>}
    </div>
  </li>;
}
