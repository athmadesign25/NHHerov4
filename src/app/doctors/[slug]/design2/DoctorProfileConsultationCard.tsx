"use client";

import { useState } from "react";
import Image from "next/image";
import { Hospital } from "lucide-react";
import { isOneClinicLocation } from "@/features/booking/shared/ClinicLocationName";
import type { ConsultationMode, DoctorListingItem } from "@/features/search/doctorListing";
import DoctorProfileAvailability from "../DoctorProfileAvailability";
import HospitalDirections from "@/features/booking/shared/HospitalDirections";
import styles from "./DoctorProfileConsultationCard.module.css";

interface Props {
  title: string;
  doctor: DoctorListingItem;
  mode: ConsultationMode;
  image?: { src: string; alt: string };
  directions?: { href: string; label: string };
  onBook?: () => void;
}

export default function DoctorProfileConsultationCard({ title, doctor, mode, image, onBook }: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasImage = !!image && !imageFailed;
  const isClinic = isOneClinicLocation(title);

  return <li className={styles.card} data-bookable={!!onBook} data-has-image={hasImage} data-mode={mode}>
    {hasImage && <div className={styles.media}>
      <Image src={image.src} alt={image.alt} fill sizes="(max-width: 1023px) 32vw, 200px" className={styles.image} onError={() => setImageFailed(true)} />
    </div>}
    {mode === "hospital" && <span className={styles.kindTag} data-kind={isClinic ? "clinic" : "hospital"}>
      {isClinic
        ? <span className={styles.oneLogo}><Image src="/icons/doctor-card/one-logo.svg" width={37} height={13} sizes="32px" alt="ONE" unoptimized /></span>
        : <Hospital size={14} aria-hidden="true" />}
      {isClinic ? "Clinic" : "Hospital"}
    </span>}
    <div className={styles.content}>
      <div className={styles.identity}>
        <h3>{title}</h3>
        {mode === "hospital" && <HospitalDirections className={styles.distance} location={title}
          distanceKm={doctor.practiceLocations?.find(location => location.hospital === title)?.distanceKm} />}
      </div>
      <div className={styles.booking}>
        <DoctorProfileAvailability doctor={doctor} mode={mode} tone="light" compact />
        {onBook && <button type="button" className={styles.action} onClick={onBook}
          aria-label={mode === "video" ? "Choose a video consultation slot" : `Choose a slot at ${title}`}>
          <span>Choose a slot</span>
        </button>}
      </div>
    </div>
  </li>;
}
