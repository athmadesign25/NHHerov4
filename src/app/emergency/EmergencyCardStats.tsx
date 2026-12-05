import MobileRollingStats from "@/components/ui/MobileRollingStats";
import styles from "./EmergencyPage.module.css";

interface EmergencyStat { title: string; description: string; benchmark?: string }
interface Props { items: EmergencyStat[]; heading?: string; label: string; note?: string; theme?: "light" | "dark" }

/** Neutral hero metrics and dividers, with a mobile ticker matching the card surface. */
export default function EmergencyCardStats({ items, heading, label, note, theme = "light" }: Props) {
  return <div className={styles.overviewNetwork} role="group" aria-label={label} data-emergency-card-stats>
    {heading && <h3>{heading}</h3>}
    <dl className={`${styles.overviewStats} ${items.length === 5 ? styles.statsFive : ""}`}>
      {items.map(item => <div key={item.title} className={styles.overviewStat}>
        <dt>{item.title}</dt><dd>{item.description}</dd>
        {item.benchmark && <dd className={styles.statBenchmark}>{item.benchmark}</dd>}
      </div>)}
    </dl>
    <MobileRollingStats theme={theme} className={styles.overviewTicker} label={label}
      items={items.map(item => ({ staticValue: item.title, label: item.description, detail: item.benchmark }))} />
    {note && <p className={styles.statNote}>{note}</p>}
  </div>;
}
