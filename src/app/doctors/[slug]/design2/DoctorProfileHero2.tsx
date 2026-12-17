"use client";

import type { ReactNode } from "react";
import ProfileHero from "@/components/ui/profile/ProfileHero";
import type { DoctorListingItem } from "@/features/search/doctorListing";
import type { Design20CardContent } from "@/features/search/design20CardContent";
import DoctorProfileHeroAction from "../DoctorProfileHeroAction";
import DoctorProfileHeroDetail from "./DoctorProfileHeroDetail";
import styles from "@/components/ui/profile/ProfileHero.module.css";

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
  const education = [...new Set(qualifications.map(value => value.trim()).filter(Boolean))];
  const experienceYears = cardContent.experienceValue?.match(/\d+(?:\.\d+)?/)?.[0];
  const initials = doctor.name.replace(/^Dr\.?\s*/i, "").split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("");
  return <ProfileHero title={doctor.name} headingId="doctor-profile-name" image={doctor.img} imageAlt={doctor.name} fallback={initials}
    breadcrumbs={[{ label: "Home", href: "/" }, { label: "Doctors", href: returnTo }, { label: doctor.name }]}
    badge={doctor.isExecutive && <span className={styles.executiveBadge}>Executive</span>}
    share={share} action={onBook && <DoctorProfileHeroAction onBook={onBook} bookable={bookable} />}>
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
  </ProfileHero>;
}
