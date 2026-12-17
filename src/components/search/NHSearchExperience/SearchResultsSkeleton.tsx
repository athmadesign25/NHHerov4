import styles from "./NHSearchExperience.module.css";

/** Keep the same columns and card sizes while a search is in flight. */
export default function SearchResultsSkeleton() {
  return (
    <div className={`${styles.resultsSplitLayout} ${styles.loadingResults}`}
      role="status" aria-label="Loading search results" aria-busy="true">
      <div aria-hidden="true">
        <div className={styles.loadingTitle} />
        <div className={styles.refDoctorsGrid}>
          {[0, 1, 2, 3].map(index => (
            <div key={index} className={styles.refDocSkeletonCard}>
              <div className={styles.refDocSkeletonShimmer} />
              <div className={styles.refDocSkeletonLine1} />
              <div className={styles.refDocSkeletonLine2} />
            </div>
          ))}
        </div>
      </div>
      <div className={styles.loadingInfo} aria-hidden="true">
        {[0, 1].map(section => (
          <div key={section}>
            <div className={styles.loadingTitle} />
            {[0, 1, 2, 3].map(row => (
              <div className={styles.loadingItem} key={row}>
                <div className={styles.refDocSkeletonLine1} />
                <div className={styles.refDocSkeletonLine2} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
