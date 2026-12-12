"use client";

import styles from "@/components/ui/profile/ProfileHeroAction.module.css";

/** Hero entry point to the same booking picker used by the floating action bar. */
export default function DoctorProfileHeroAction({ onBook, bookable }: {
  onBook: (button: HTMLButtonElement) => void;
  bookable: boolean;
}) {
  return <div className={styles.actions} data-profile-hero-action>
    {bookable
      ? <button data-booking-source-surface type="button" className={styles.button} aria-haspopup="dialog" onClick={event => onBook(event.currentTarget)}>Book appointment</button>
      : <a className={styles.button} href="tel:08067506836">Book appointment</a>}
  </div>;
}
