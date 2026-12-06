import styles from "./HeroBottomBlur.module.css";

/** Feathered lower frost matching the Banashankari v5 hero. */
export default function HeroBottomBlur() {
  return <div className={styles.blur} data-hero-bottom-blur aria-hidden="true" />;
}
