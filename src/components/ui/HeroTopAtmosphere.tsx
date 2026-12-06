import styles from "./HeroTopAtmosphere.module.css";

/** Static, feathered top blur shared by media heroes. */
export default function HeroTopAtmosphere() {
  return <div className={styles.atmosphere} data-hero-top-atmosphere aria-hidden="true">
    <span className={styles.blur} />
    <span className={styles.blur} />
    <span className={styles.blur} />
  </div>;
}
