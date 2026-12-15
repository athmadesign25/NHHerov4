import BookingActionLabel from "../shared/BookingActionLabel";
import BenefitTicketSurface from "./BenefitTicketSurface";
import BenefitIcon from "./BenefitIcon";
import type { SponsorshipId } from "./pricing";
import styles from "./BenefitOfferCard.module.css";

interface BenefitOfferCardProps {
  kind: "coupon" | "sponsorship";
  name: string;
  saving: string;
  description: string;
  sponsorId?: SponsorshipId;
  selected: boolean;
  disabled: boolean;
  eligible?: boolean;
  onApply: () => void;
  onRemove: () => void;
}

export default function BenefitOfferCard({ kind, name, saving, description, sponsorId, selected, disabled, eligible = true, onApply, onRemove }: BenefitOfferCardProps) {
  const action = selected ? "Remove" : "Apply";

  return (
    <li className={styles.offer} data-kind={kind} data-selected={selected || undefined}>
      <BenefitTicketSurface />
      <div className={styles.header}>
        <span className={styles.mark} data-benefit-artwork aria-hidden="true"><BenefitIcon kind={kind} sponsorId={sponsorId} /></span>
        <div className={styles.value}>
          <h3>{name}</h3>
          <p className={styles.name}>{saving}</p>
        </div>
        {eligible ? (
          <button className={styles.action} type="button" disabled={disabled} aria-label={`${action} ${name}`} onClick={selected ? onRemove : onApply}>
            <BookingActionLabel>{action}</BookingActionLabel>
          </button>
        ) : <span className={styles.unavailable}>Unavailable</span>}
      </div>
      <p className={styles.terms} data-benefit-tear>{description}</p>
    </li>
  );
}
