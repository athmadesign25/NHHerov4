"use client";

import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import { useState } from "react";
import { Hospital, Video } from "lucide-react";
import Image from "next/image";
import ClinicLocationName, { isOneClinicLocation } from "@/features/booking/shared/ClinicLocationName";
import type { ConsultationMode, DoctorListingItem } from "@/features/search/doctorListing";
import DoctorProfileAvailability from "../DoctorProfileAvailability";
import HospitalDirections from "@/features/booking/shared/HospitalDirections";
import styles from "./DoctorProfileConsultationCard.module.css";

interface Props {
  title: string;
  specialities?: string[];
  doctor: DoctorListingItem;
  mode: ConsultationMode;
  image?: { src: string; alt: string };
  onBook?: () => void;
}

export default function DoctorProfileConsultationCard({ title, specialities, doctor, mode, image, onBook }: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasImage = !!image && !imageFailed;
  const isClinic = isOneClinicLocation(title);

  const FallbackIcon = mode === "video" ? Video : Hospital;

  return <li className={styles.card} data-bookable={!!onBook} data-mode={mode}>
    <div className={styles.media}>
      {hasImage ? <Image src={image.src} alt={image.alt} fill sizes="(max-width: 1023px) 32vw, 200px" className={styles.image} onError={() => setImageFailed(true)} /> : <FallbackIcon aria-hidden className={styles.fallbackIcon} />}
    </div>
    {mode === "hospital" && <span className={styles.kindTag} data-kind={isClinic ? "clinic" : "hospital"}>
      {isClinic ? "Clinic" : "Hospital"}
    </span>}
    <div className={styles.content}>
      <div className={styles.identity}>
        <h3 aria-label={title}>
          {mode === "hospital" ? <ClinicLocationName location={title} directions={
            <HospitalDirections className={styles.distance} location={title}
              distanceKm={doctor.practiceLocations?.find(location => location.hospital === title)?.distanceKm} />
          } /> : title}
        </h3>
        {!!specialities?.length && <p className={styles.specialities}>{specialities.join(" · ")}</p>}
      </div>
      <div className={styles.booking}>
        <DoctorProfileAvailability doctor={doctor} mode={mode} tone="light" compact />
        {onBook && <button type="button" className={styles.action} onClick={onBook}
          aria-label={mode === "video" ? "Select slot for a video consultation" : `Select slot at ${title}`}>
          <BookingActionLabel>Select slot</BookingActionLabel>
        </button>}
      </div>
    </div>
  </li>;
}
