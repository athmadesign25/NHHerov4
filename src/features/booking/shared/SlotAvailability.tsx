import { formatBookingDate } from "./dates";
import styles from "./SlotAvailability.module.css";

export function AvailableSlotCount({ count }: { count: number }) {
  if (!count) return null;
  return <span className={styles.countGroup}>
    <span className={styles.divider} aria-hidden="true" />
    <span className={styles.count}>{count} {count === 1 ? "slot" : "slots"} available</span>
  </span>;
}

export function UnavailableSlotMessage({ nextDate, onChooseDate }: {
  nextDate?: string;
  onChooseDate: (date: string) => void;
}) {
  return <>
    <h4>No slots available for this date</h4>
    <p>Please select another date to view available slots.</p>
    {nextDate && <button type="button" className={styles.nextAvailable} onClick={() => onChooseDate(nextDate)}>
      Next available: {formatBookingDate(nextDate, "short")}
    </button>}
  </>;
}
