"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, type MotionStyle } from "framer-motion";
import Breadcrumbs from "@/features/hospital-directory/components/ui/Breadcrumbs";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import ListingHeroStats from "@/features/hospital-directory/components/ui/ListingHeroStats";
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

export default function FacilityHero({ name, city, subtitle, gallery, stats, booking, motionStyle }: FacilityHeroProps & { motionStyle: MotionStyle }) {
  const [index, select] = useState(0);
  return <motion.section style={motionStyle} className={styles.hero} data-nav-theme="dark" aria-labelledby="facility-title">
    <ClinicalHeroBackdrop src={gallery[index]} alt={`${name}, photograph ${index + 1}`} priority={index === 0} rightFocal={false} />
    <div className={styles.heroShade} aria-hidden />
    <div className={`${styles.container} ${styles.heroInner}`}>
      <Breadcrumbs theme="dark" items={[{ label: "Home", href: "/" }, { label: "Hospitals & Clinics", href: "/hospitals-clinics" }, { label: city }]} />
      <h1 id="facility-title">{name}</h1>
      <p>{subtitle}</p>
      <div className={styles.heroActions}>
        <Link href={booking} className={styles.whiteButton}>Find a doctor</Link>
        <PhotoControls label="hospital photograph" count={gallery.length} index={index} select={select} />
      </div>
      {stats.length > 0 && <ListingHeroStats stats={stats} compact />}
    </div>
  </motion.section>;
}
