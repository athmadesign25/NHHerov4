"use client";

import { useState } from "react";
import Image from "next/image";
import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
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

  return <li className={styles.card} data-bookable={!!onBook} data-has-image={hasImage} data-mode={mode}>
    {hasImage && <div className={styles.media}>
      <Image src={image.src} alt={image.alt} fill sizes="(max-width: 1023px) 32vw, 200px" className={styles.image} onError={() => setImageFailed(true)} />
    </div>}
    <div className={styles.content}>
      <div className={styles.identity}>
        <h3>{mode === "hospital" ? <ClinicLocationName location={title} /> : title}</h3>
        {mode === "hospital" && <HospitalDirections location={title}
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
