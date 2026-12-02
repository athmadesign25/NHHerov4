import { ArrowUpDown, History, Video } from "lucide-react";
import styles from "./MobileFilterPreferences.module.css";

interface Props {
  video: boolean;
  onVideoChange: () => void;
  history: boolean;
  historyRequiresLogin: boolean;
  onHistoryChange: () => void;
  earliest: boolean;
  onEarliestChange: () => void;
  date: string;
  onDateChange: (date: string) => void;
  minDate: string;
  maxDate: string;
}

export default function MobileFilterPreferences(props: Props) {
  return <fieldset className={styles.preferences}>
    <legend>Appointment preferences</legend>
    <label className={styles.date}>Appointment date
      <input type="date" value={props.date} min={props.minDate} max={props.maxDate} onChange={event => { if (event.currentTarget.validity.valid) props.onDateChange(event.currentTarget.value); }} />
    </label>
    <div className={styles.options}>
      <button type="button" aria-pressed={props.video} onClick={props.onVideoChange}><Video size={16} aria-hidden />Video consultation</button>
      <button type="button" aria-pressed={props.earliest} onClick={props.onEarliestChange}><ArrowUpDown size={16} aria-hidden />Earliest slot</button>
      <button type="button" aria-pressed={props.history} aria-haspopup={props.historyRequiresLogin ? "dialog" : undefined} onClick={props.onHistoryChange}><History size={16} aria-hidden />Previously booked{props.historyRequiresLogin && <span>Sign in</span>}</button>
    </div>
  </fieldset>;
}
