"use client";

import Link from "next/link";
import { motion, type MotionStyle } from "framer-motion";
import Breadcrumbs from "@/features/hospital-directory/components/ui/Breadcrumbs";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import HeroParameters from "@/components/ui/HeroParameters";
import PhotoControls from "./PhotoControls";
import type { FacilityProfile } from "./profileTypes";
import styles from "./FacilityProfile.module.css";

export interface FacilityHeroProps {
  name: string;
  city: string;
  subtitle: string;
  gallery: string[];
  stats: FacilityProfile["stats"];
  booking: string;
}

interface InternalHeroProps extends FacilityHeroProps {
  index: number;
  onSelect: (nextIndex: number) => void;
  showBackdropMedia: boolean;
  motionStyle: MotionStyle;
}

export default function FacilityHero({
  name,
  city,
  subtitle,
  gallery,
  stats,
  booking,
  index,
  onSelect,
  showBackdropMedia,
  motionStyle,
}: InternalHeroProps) {
  return <motion.section id="facility-hero" style={motionStyle} className={styles.hero} data-nav-theme="dark" aria-labelledby="facility-title">
    <ClinicalHeroBackdrop src={gallery[index]} alt={`${name}, photograph ${index + 1}`} priority={index === 0} rightFocal={false} showMedia={showBackdropMedia} />
    <div className={`${styles.container} ${styles.heroInner}`}>
      <Breadcrumbs theme="dark" items={[{ label: "Home", href: "/" }, { label: "Hospitals & Clinics", href: "/hospitals-clinics" }, { label: city }]} />
      <h1 id="facility-title">{name}</h1>
      <p>{subtitle}</p>
      <div className={styles.heroActions}>
        <Link href={booking} className={styles.whiteButton}>Find a doctor</Link>
        <PhotoControls label="hospital photograph" count={gallery.length} index={index} select={onSelect} />
      </div>
      <HeroParameters items={stats} />
    </div>
  </motion.section>;
}
