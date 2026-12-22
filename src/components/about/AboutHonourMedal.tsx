import Image from "next/image";
import styles from "./AboutHonoursSection.module.css";

export default function AboutHonourMedal({ badgeImage }: { badgeImage?: string }) {
  return (
    <div className={styles.medal} aria-hidden="true">
      <div className={styles.face} data-wordmark={!badgeImage}>
        {badgeImage ? (
          <Image src={badgeImage} alt="" width={280} height={280}
            sizes="(max-width: 768px) 36vw, 230px" className={styles.mark} />
        ) : (
          <div className={styles.stageMark}>
            <span>HIMSS AMAM</span><strong>6</strong><span>Stage</span>
          </div>
        )}
      </div>
    </div>
  );
}
