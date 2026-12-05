import styles from "./AppointmentConfirmation8.module.css";

export default function PaymentCountdown({ seconds }: { seconds: number }) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return <strong className={styles.headingTimer} role="timer" aria-live="off" aria-label={`${minutes} minutes ${remainder} seconds remaining`}>
    {String(minutes).padStart(2, "0")}:{String(remainder).padStart(2, "0")}
  </strong>;
}
