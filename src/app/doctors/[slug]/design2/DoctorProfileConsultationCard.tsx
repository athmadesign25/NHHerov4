"use client";

import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import ProfileLocationCard from "@/components/ui/profile/ProfileLocationCard";
import ClinicLocationName, { isOneClinicLocation } from "@/features/booking/shared/ClinicLocationName";
import type { ConsultationMode, DoctorListingItem } from "@/features/search/doctorListing";
import DoctorProfileAvailability from "../DoctorProfileAvailability";
import HospitalDirections from "@/features/booking/shared/HospitalDirections";
import styles from "@/components/ui/profile/ProfileLocationCard.module.css";

interface Props {
  title: string;
  specialities?: string[];
  doctor: DoctorListingItem;
  mode: ConsultationMode;
  image?: { src: string; alt: string };
  onBook?: () => void;
}

export default function DoctorProfileConsultationCard({ title, specialities, doctor, mode, image, onBook }: Props) {
  const name = mode === "hospital" ? <ClinicLocationName location={title} directions={
    <HospitalDirections className={styles.distance} location={title}
      distanceKm={doctor.practiceLocations?.find(location => location.hospital === title)?.distanceKm} />
  } /> : title;

  return <ProfileLocationCard title={title} name={name} image={image} mode={mode} description={specialities?.join(" · ")} bookable={!!onBook}
    kind={mode === "hospital" ? (isOneClinicLocation(title) ? "Clinic" : "Hospital") : undefined}>
    <DoctorProfileAvailability doctor={doctor} mode={mode} tone="light" compact />
    {onBook && <button type="button" className={styles.action} onClick={onBook}
      aria-label={mode === "video" ? "Select slot for a video consultation" : `Select slot at ${title}`}>
      <BookingActionLabel>Select slot</BookingActionLabel>
    </button>}
  </ProfileLocationCard>;
}
