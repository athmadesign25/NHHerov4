"use client";

import DetailHeroCopy from "@/components/ui/DetailHeroCopy";
import DetailHeroLink from "@/components/ui/DetailHeroLink";
import { motion, type MotionStyle } from "framer-motion";
import Breadcrumbs from "@/features/hospital-directory/components/ui/Breadcrumbs";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import { useClinicalScrim } from "@/components/ui/ClinicalScrimPreview";
import HeroParameters from "@/components/ui/HeroParameters";
import FacilityGoogleRating from "./FacilityGoogleRating";
import type { FacilityGoogleRatingData } from "./facilityRatings";
import PhotoControls from "./PhotoControls";
import type { FacilityProfile } from "./profileTypes";
import styles from "./FacilityProfile.module.css";
import photography from "./FacilityPhotography.module.css";

// A portrait viewport crops a landscape photo cleanly without clipping edges.
export const facilityImageSizes = "(max-width: 768px) 100vw, 100vw";

export interface FacilityHeroProps {
  name: string;
  city: string;
  subtitle: string;
  gallery: string[];
  stats: FacilityProfile["stats"];
  googleRating?: FacilityGoogleRatingData;
  booking: string;
  softTop?: boolean;
}

interface InternalHeroProps extends FacilityHeroProps {
  index: number;
  onSelect: (nextIndex: number) => void;
  motionStyle: MotionStyle;
}

export default function FacilityHero({
  name,
  city,
  subtitle,
  gallery,
  stats,
  googleRating,
  booking,
  softTop,
  index,
  onSelect,
  motionStyle,
}: InternalHeroProps) {
  const version = useClinicalScrim();
  const heroTheme = version === "v1" ? "light" : "dark";
  const citySuffix = `, ${city}`;
  const displayName = name.endsWith(citySuffix) ? name.slice(0, -citySuffix.length) : name;

  return (
    <motion.section
      id="facility-hero"
      style={motionStyle}
      className={`${styles.hero} ${softTop ? photography.softTop : ""}`}
      data-nav-theme={heroTheme}
      data-scrim-mode={version}
      aria-labelledby="facility-title"
    >
      <ClinicalHeroBackdrop
        src={gallery[index] ?? ""}
        slides={gallery}
        activeIndex={index}
        alt={`${name}, photograph ${index + 1}`}
        priority
        sizes={facilityImageSizes}
        rightFocal
      />
      <div className={`${styles.container} ${styles.heroInner}`}>
        <Breadcrumbs
          className={styles.heroBreadcrumb}
          theme={heroTheme}
          items={[
            { label: "Home", href: "/" },
            { label: "Hospitals & Clinics", href: "/hospitals-clinics" },
            { label: city },
          ]}
        />
        <DetailHeroCopy titleId="facility-title" title={displayName} introduction={subtitle} />
        {googleRating && <FacilityGoogleRating {...googleRating} />}
        <div className={styles.heroActions}>
          <DetailHeroLink href={booking}>Find a doctor</DetailHeroLink>
          {stats.length === 0 && gallery.length > 1 && (
            <div className={styles.heroPhotoControls}>
              <PhotoControls label="facility photograph" count={gallery.length} index={index} select={onSelect} images={gallery} />
            </div>
          )}
        </div>
        {stats.length > 0 && (
          <div className={styles.heroBottomRow}>
            <div className={styles.heroParamsSlot}>
              <HeroParameters items={stats} />
            </div>
            {gallery.length > 1 && (
              <div className={styles.heroPhotoControls}>
                <PhotoControls label="facility photograph" count={gallery.length} index={index} select={onSelect} images={gallery} />
              </div>
            )}
          </div>
        )}
      </div>
    </motion.section>
  );
}
