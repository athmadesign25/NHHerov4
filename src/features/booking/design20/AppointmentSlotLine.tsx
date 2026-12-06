import type { ReactNode } from "react";
import SlotSelectionValue from "../components/SlotSelectionValue";
import type { AppointmentSelection } from "../design7/model";
import { formatBookingDate } from "../format";
import styles from "./AppointmentSlotLine.module.css";

export default function AppointmentSlotLine({ selection, children }: { selection: AppointmentSelection; children?: ReactNode }) {
  return <div className={styles.line}>
    <div className={styles.when}>
      <time dateTime={selection.date}>{formatBookingDate(selection.date, "short")}</time>
      <SlotSelectionValue selection={selection}><span className={styles.time}>{selection.time}</span></SlotSelectionValue>
    </div>
    {children}
  </div>;
}
