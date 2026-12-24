"use client";

import { Calendar, Camera, MapPin } from "lucide-react";
import HorizontalMediaRail from "@/components/ui/HorizontalMediaRail";
import LibraryPhotoCard from "@/components/ui/LibraryPhotoCard";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import type { CsrActivityAlbum } from "@/data/csrData";
import styles from "./CsrFeaturedCarousel.module.css";

interface CsrFeaturedCarouselProps {
  items: CsrActivityAlbum[];
}

export default function CsrFeaturedCarousel({ items }: CsrFeaturedCarouselProps) {
  if (!items.length) return null;

  return (
    <section
      id="featured-csr"
      className={styles.section}
      aria-labelledby="featured-csr-heading"
      data-nav-theme="light"
    >
      <div className={styles.headerContainer}>
        <div className={styles.headerBlock}>
          <h2 id="featured-csr-heading" className={styles.sectionTitle}>
            <TextSweepEffect
              words={["Featured CSR"]}
              sweepMs={1200}
              finalColor="var(--color-text)"
            />
          </h2>
          <p className={styles.sectionSubtitle}>
            Highlighted community health drives, paediatric care, and outreach programmes across India.
          </p>
        </div>
      </div>

      <HorizontalMediaRail
        id="featured-csr-rail"
        labelledBy="featured-csr-heading"
        itemLabel="Featured CSR initiatives"
        variant="edge"
        pagination
      >
        {items.map((album) => (
          <LibraryPhotoCard
            key={album.id}
            placement="rail"
            heading="h3"
            title={album.title}
            category={
              <>
                {album.category} · {album.displayDate}
              </>
            }
            image={album.coverImage}
            description={album.summary}
            badge={
              <span className={styles.photoBadge}>
                <Camera size={12} aria-hidden="true" />
                <span>{album.photos.length} photos</span>
              </span>
            }
            metadata={
              <>
                <span className={styles.metaItem}>
                  <MapPin size={13} aria-hidden="true" />
                  {album.location}
                </span>
                <span className={styles.metaItem}>
                  <Calendar size={13} aria-hidden="true" />
                  {album.impactNote}
                </span>
              </>
            }
            primary={{
              label: "Read more",
              href: `/csr/activities/${album.id}`,
            }}
            showMobileMetadata
          />
        ))}
      </HorizontalMediaRail>
    </section>
  );
}
