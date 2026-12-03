import type { ReactNode } from "react";
import { Check } from "lucide-react";
import BenefitTicketSurface from "./BenefitTicketSurface";
import styles from "./BenefitsDialog.module.css";

interface BenefitOfferCardProps {
  name: string;
  saving: string;
  description: string;
  mark?: ReactNode;
  selected: boolean;
  disabled: boolean;
  eligible?: boolean;
  onApply: () => void;
}

export default function BenefitOfferCard({ name, saving, description, mark, selected, disabled, eligible = true, onApply }: BenefitOfferCardProps) {
  return <li className={styles.offer} data-selected={selected || undefined} data-unavailable={!eligible || undefined}>
    <BenefitTicketSurface />
    <div className={styles.offerHeader}>
      <div className={styles.offerCopy}>
        <h3 className={styles.offerTitle}>{mark}<span>{name}</span></h3>
        <p className={styles.saving}>{saving}</p>
      </div>
      {selected
        ? <span className={styles.applied}><Check className={styles.check} size={16} strokeWidth={2.5} aria-hidden />Applied</span>
        : <button className={styles.apply} type="button" disabled={disabled || !eligible} aria-label={`Apply ${name}`} onClick={onApply}>Apply</button>}
    </div>
    <div className={styles.offerDetails} data-benefit-tear>
      <p>{description}</p>
      {!eligible && <p className={styles.eligibility}>Not eligible for this payable amount</p>}
    </div>
  </li>;
}
