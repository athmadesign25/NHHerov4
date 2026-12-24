"use client";

import FacilityHeading from "./FacilityHeading";
import PhotoBatchGallery, { type PhotoBatchItem } from "@/components/ui/PhotoBatchGallery";
import styles from "./FacilityPhotoGallerySection.module.css";

interface FacilityPhotoGallerySectionProps {
  unitName: string;
  unitType: "hospital" | "clinic";
  items: PhotoBatchItem[];
}

export default function FacilityPhotoGallerySection({
  unitName,
  unitType,
  items,
}: FacilityPhotoGallerySectionProps) {
  if (!items.length) return null;

  const heading =
    unitType === "clinic" ? "Clinic Photo Gallery" : "Hospital Photo Gallery";

  return (
    <section
      id="photo-gallery"
      className={styles.section}
      aria-labelledby="facility-photo-gallery-heading"
    >
      <div className={styles.measure}>
        <div className={styles.header}>
          <FacilityHeading id="facility-photo-gallery-heading" centered>
            {heading}
          </FacilityHeading>
          <p className={styles.subtitle}>
            Explore our campus, clinical facilities, diagnostics, and patient care spaces.
          </p>
        </div>

        <PhotoBatchGallery
          items={items}
          batchSize={6}
          ariaLabel={`${unitName} photographs`}
          viewerLabel={`${unitName} photo viewer`}
        />
      </div>
    </section>
  );
}
