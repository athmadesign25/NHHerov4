"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import type { DoctorListingItem } from "@/features/search/doctorListing";
import type { Design20CardContent } from "@/features/search/design20CardContent";
import { duration, ease } from "@/lib/motion";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import DoctorProfileHeroAction from "../DoctorProfileHeroAction";
import DoctorProfileHeroDetail from "./DoctorProfileHeroDetail";
import styles from "./DoctorProfileHero2.module.css";

interface Props {
  doctor: DoctorListingItem;
  cardContent: Design20CardContent;
  qualifications: string[];
  returnTo: string;
  expertiseSection?: string;
  qualificationsSection?: string;
  onSectionNavigate: (section: string, keyboard: boolean) => void;
  share?: ReactNode;
  onBook?: () => void;
  bookable?: boolean;
}

export default function DoctorProfileHero2({ doctor, cardContent, qualifications, returnTo, expertiseSection, qualificationsSection, onSectionNavigate, share, onBook, bookable = false }: Props) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const { heroMotionStyle, isMobile } = useLibraryHeroBlendShrink();
  const education = [...new Set(qualifications.map(value => value.trim()).filter(Boolean))];
  const experienceYears = cardContent.experienceValue?.match(/\d+(?:\.\d+)?/)?.[0];
  const initials = doctor.name.replace(/^Dr\.?\s*/i, "").split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("");
  const hasPortrait = !!doctor.img && failedImage !== doctor.img;
  return <div className={styles.heroStage}>
  <motion.header className={styles.hero} style={reduced || isMobile ? undefined : heroMotionStyle} aria-labelledby="doctor-profile-name" data-portrait={hasPortrait} data-nav-theme="dark" data-profile-hero>
    <div className={styles.portrait}>
      {hasPortrait ? <Image src={doctor.img} alt={doctor.name} fill sizes="(max-width: 767px) 100vw, 60vw" preload className={styles.photo} onError={() => setFailedImage(doctor.img)} />
        : <div className={styles.photoFallback} role="img" aria-label={`${doctor.name}, photo unavailable`}><span aria-hidden>{initials}</span></div>}
    </div>
    <div className={styles.scrim} aria-hidden />
    <div className={styles.inner}>
    <div className={styles.content}>
    <motion.div className={styles.identity} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: duration.slow, ease: ease.out }}>
      <Breadcrumbs className={styles.breadcrumbs} theme="dark" items={[
        { label: "Home", href: "/" },
        { label: "Doctors", href: returnTo },
        { label: doctor.name },
      ]} />
      <div className={styles.headingRow}>
      <div className={styles.name}>
        <h1 id="doctor-profile-name">{doctor.name}</h1>
        <div className={styles.nameSweep} aria-hidden="true">
          <TextSweepEffect key={doctor.name} words={[doctor.name]} sweepMs={duration.slowest * 2000}
            active={!reduced} sweepColor="var(--color-heading-wipe)"
            finalColor="var(--color-text-inverse)" />
        </div>
      </div>
      {share && <div className={styles.share} data-profile-hero-share>{share}</div>}
      </div>
      <div className={styles.clinicalDetails}>
        {(doctor.speciality || experienceYears) && <div className={styles.identityMeta}>
          {doctor.speciality && <DoctorProfileHeroDetail className={styles.speciality} text={doctor.speciality} items={doctor.speciality.split(",").map(item => item.trim()).filter(Boolean)} label="specialties" section={expertiseSection} onNavigate={onSectionNavigate} />}
          {experienceYears && <span className={styles.experience} aria-label={`${experienceYears}+ years ${cardContent.experienceLabel}`}>
            {doctor.speciality && <span aria-hidden>·</span>}<span>{experienceYears}+ yrs</span>
          </span>}
        </div>}
        {(education.length > 0 || cardContent.fullExpertise.length > 0 || cardContent.language) && <div className={styles.credentials}>
          {!!education.length && <DoctorProfileHeroDetail text={education.join(" · ")} items={education} label="qualifications" section={qualificationsSection} onNavigate={onSectionNavigate} />}
          {!!cardContent.fullExpertise.length && <DoctorProfileHeroDetail text={`Expertise: ${cardContent.fullExpertise.join(" · ")}`} items={cardContent.fullExpertise} label="expertise" section={expertiseSection} onNavigate={onSectionNavigate} />}
          {cardContent.language && <p className={styles.language}>Speaks {cardContent.language}</p>}
        </div>}
      </div>
      {onBook && <DoctorProfileHeroAction onBook={onBook} bookable={bookable} />}
    </motion.div>
    </div>
    </div>
  </motion.header>
  </div>;
}
