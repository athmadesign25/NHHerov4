"use client";

import CrossfadePhoto from "@/components/ui/CrossfadePhoto";
import styles from "./FacilityDaylightBackdrop.module.css";

interface Props {
  src: string;
  cover: string;
  sizes: string;
}

/** Keep the current frame visible until the next photograph is ready to dissolve in. */
export default function FacilityDaylightBackdrop({ src, cover, sizes }: Props) {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <div className={styles.photographs} data-cover={src === cover || undefined}>
        <CrossfadePhoto src={src} prioritySrc={cover} sizes={sizes} className={styles.photo} />
      </div>
    </div>
  );
}
