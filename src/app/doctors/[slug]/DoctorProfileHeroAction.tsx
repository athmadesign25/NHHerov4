"use client";

import styles from "./DoctorProfileHeroAction.module.css";

/** Hero entry point to the same booking picker used by the floating action bar. */
export default function DoctorProfileHeroAction({ onBook, bookable }: {
  onBook: () => void;
  bookable: boolean;
}) {
  return <div className={styles.actions}>
    {bookable
      ? <button type="button" className={styles.button} aria-haspopup="dialog" onClick={onBook}>Book appointment</button>
      : <a className={styles.button} href="tel:08067506836">Book appointment</a>}
  </div>;
}
