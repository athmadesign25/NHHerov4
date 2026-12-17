"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import type { DoctorListingItem } from "@/features/search/doctorListing";
import type { Design20CardContent } from "@/features/search/design20CardContent";
import { duration, ease } from "@/lib/motion";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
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
  onBook?: (button: HTMLButtonElement) => void;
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
  const nameRef = useRef<HTMLHeadingElement>(null);
  const shareRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const name = nameRef.current;
    const control = shareRef.current;
    if (!name || !control) return;
    const range = document.createRange();
    const alignShare = () => {
      const text = name.firstChild;
      const box = name.getBoundingClientRect();
      if (!(text instanceof Text) || !box.width) return;
      let firstWord: DOMRect | undefined;
      let lineEnd = box.left;
      // A whole-line range can include the space where a balanced name wraps.
      for (const word of text.data.matchAll(/\S+/g)) {
        range.setStart(text, word.index);
        range.setEnd(text, word.index + word[0].length);
        const fragment = range.getClientRects()[0];
        if (!fragment) continue;
        firstWord ??= fragment;
        if (fragment.top > firstWord.top + 1) break;
        lineEnd = fragment.right;
      }
      // Convert the unused width of line one back to layout pixels during hero scaling.
      const offset = (lineEnd - box.right) * parseFloat(getComputedStyle(name).width) / box.width;
      control.style.insetInlineStart = `${offset}px`;
    };
    alignShare();
    const observer = new ResizeObserver(alignShare);
    observer.observe(name);
    document.fonts.addEventListener("loadingdone", alignShare);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", alignShare);
    };
  }, [doctor.name, share]);
  return <div className={styles.heroStage} data-profile-hero-boundary>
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
      {doctor.isExecutive && <span className={styles.executiveBadge}>Executive</span>}
      <div className={styles.headingRow}>
        <h1 ref={nameRef} className={styles.name} id="doctor-profile-name">{doctor.name}</h1>
        {share && <div ref={shareRef} className={styles.share} data-profile-hero-share>{share}</div>}
      </div>
      <div className={styles.clinicalDetails}>
        {(doctor.speciality || experienceYears) && <p className={styles.mobileSpeciality}>
          {doctor.speciality}{experienceYears && <> {doctor.speciality && <span aria-hidden>· </span>}<span className={styles.mobileExperience} aria-label={`${experienceYears}+ years ${cardContent.experienceLabel}`}>{experienceYears}+ yrs</span></>}
        </p>}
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
