import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./FacilityProfile.module.css";

interface Props {
  index: number;
  count: number;
  label: string;
  select: (index: number) => void;
  images?: string[];
  imageLabels?: string[];
}

export default function PhotoControls({ index, count, label, select, images, imageLabels }: Props) {
  if (count < 2) return null;

  if (images && images.length === count) {
    return (
      <div className={styles.filmstrip} role="group" aria-label={label}>
        <button
          type="button"
          className={styles.filmArrow}
          aria-label={`Previous ${label}`}
          onClick={() => select((index + count - 1) % count)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        {images.map((src, i) => (
          <button
            key={`${src}-${i}`}
            type="button"
            className={styles.filmThumb}
            aria-label={imageLabels?.[i] ?? `${label} ${i + 1} of ${count}`}
            aria-pressed={i === index}
            onClick={() => select(i)}
          >
            <Image src={src} alt="" fill sizes="64px" />
          </button>
        ))}
        <button
          type="button"
          className={styles.filmArrow}
          aria-label={`Next ${label}`}
          onClick={() => select((index + 1) % count)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className={styles.barLoader} role="group" aria-label={label}>
      <button
        type="button"
        className={styles.filmArrow}
        aria-label={`Previous ${label}`}
        onClick={() => select((index + count - 1) % count)}
      >
        <ChevronLeft aria-hidden="true" />
      </button>
      <div className={styles.barSegments} role="tablist" aria-label={label}>
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`${label} ${i + 1} of ${count}`}
            className={`${styles.barSegment} ${i === index ? styles.barSegmentActive : ""}`}
            onClick={() => select(i)}
          />
        ))}
      </div>
      <button
        type="button"
        className={styles.filmArrow}
        aria-label={`Next ${label}`}
        onClick={() => select((index + 1) % count)}
      >
        <ChevronRight aria-hidden="true" />
      </button>
    </div>
  );
}
