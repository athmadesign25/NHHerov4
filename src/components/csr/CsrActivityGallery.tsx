"use client";

import { useMemo, useState } from "react";
import { Calendar, Camera, GraduationCap, Heart, MapPin, Stethoscope, Users } from "lucide-react";
import HorizontalMediaRail from "@/components/ui/HorizontalMediaRail";
import LibraryPhotoCard from "@/components/ui/LibraryPhotoCard";
import MiniFilterChip from "@/components/ui/MiniFilterChip";
import SectionLink from "@/components/ui/SectionLink";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import type { CsrActivityAlbum } from "@/data/csrData";
import styles from "./CsrActivityGallery.module.css";

interface CsrActivityGalleryProps {
  items: CsrActivityAlbum[];
}

const CATEGORY_ICONS: Record<CsrActivityAlbum["category"], typeof Stethoscope> = {
  "Health Camps": Stethoscope,
  "Community Drives": Users,
  "Paediatric Care": Heart,
  "Education & Radio": GraduationCap,
};

export default function CsrActivityGallery({ items }: CsrActivityGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(items.map((item) => item.category)))],
    [items],
  );

  const filtered = useMemo(
    () =>
      selectedCategory === "All"
        ? items
        : items.filter((item) => item.category === selectedCategory),
    [items, selectedCategory],
  );

  if (!items.length) return null;

  return (
    <section
      id="csr-activities"
      className={styles.section}
      aria-labelledby="csr-activities-heading"
      data-nav-theme="light"
    >
      <div className={styles.headerContainer}>
        <div className={styles.headerBlock}>
          <h2 id="csr-activities-heading" className={styles.sectionTitle}>
            <TextSweepEffect
              words={["Recent CSR Activities"]}
              sweepMs={1200}
              finalColor="var(--color-text)"
            />
          </h2>
          <p className={styles.sectionSubtitle}>
            Field moments from our rural health camps, paediatric care, and community drives.
          </p>
          <div className={styles.headerActionWrap}>
            <SectionLink href="/csr/activities">View all photos</SectionLink>
          </div>
        </div>

        {categories.length > 2 && (
          <div className={styles.filterRow} role="group" aria-label="Filter CSR activities by category">
            {categories.map((cat) => {
              const Icon =
                cat !== "All" ? CATEGORY_ICONS[cat as CsrActivityAlbum["category"]] : undefined;
              return (
                <MiniFilterChip
                  key={cat}
                  label={cat === "All" ? `All (${items.length})` : cat}
                  icon={Icon ? <Icon size={14} aria-hidden="true" /> : undefined}
                  selected={selectedCategory === cat}
                  onClick={() => setSelectedCategory(cat)}
                />
              );
            })}
          </div>
        )}
      </div>

      <HorizontalMediaRail
        key={selectedCategory}
        id="csr-activities-rail"
        labelledBy="csr-activities-heading"
        itemLabel="CSR activity photo albums"
        variant="edge"
        pagination
      >
        {filtered.map((album) => (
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
              label: "View photos",
              href: `/csr/activities/${album.id}`,
            }}
            showMobileMetadata
          />
        ))}
      </HorizontalMediaRail>
    </section>
  );
}
