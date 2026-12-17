"use client";

import type { ConsultationMode, DoctorListingItem } from "@/features/search/doctorListing";
import { selectDesign17ProfileHospital } from "@/features/search/design17Profile";
import { getDesign20BookingDoctor } from "@/features/search/design20Directory";
import { specialtyPractices } from "@/features/booking/design20/specialtyPractices";
import { getDoctorProfileHospitalImage } from "@/features/search/doctorProfileHospitalImages";
import DoctorProfileConsultationCard from "./DoctorProfileConsultationCard";
import styles from "@/components/ui/profile/ProfilePage.module.css";

interface Props {
  doctor: DoctorListingItem;
  hospitals: string[];
  onBook?: (mode: ConsultationMode, hospital: string) => void;
}

export default function DoctorProfileLocations2({ doctor, hospitals, onBook }: Props) {
  if (!hospitals.length && !doctor.modes.video) return null;
  const bookingDoctor = getDesign20BookingDoctor(doctor.id);
  const practices = specialtyPractices(doctor.id);
  const listedSpecialities = doctor.speciality.split(/\s*[,·|]\s*/).filter(Boolean);
  const bookableHospitals = bookingDoctor?.locations?.map(location => location.name) ?? (bookingDoctor ? [bookingDoctor.hospital] : []);
  return <section id="profile-locations" className={`${styles.chapter} ${styles.readingChapter}`} aria-labelledby="profile-locations-heading">
    <header className={styles.chapterHeading}><h2 id="profile-locations-heading">Hospitals &amp; clinics availability</h2></header>
    <ul className={styles.locations}>
      {hospitals.map(hospital => {
        const canBook = !!onBook && doctor.modes.hospital && bookableHospitals.includes(hospital);
        const specialities = practices
          ? Object.keys(practices).filter(name => practices[name].includes(hospital))
          : hospitals.length === 1 || listedSpecialities.length === 1 ? listedSpecialities : [];
        return <DoctorProfileConsultationCard key={hospital} title={hospital}
          specialities={specialities}
          doctor={selectDesign17ProfileHospital(doctor, hospital)} mode="hospital"
          image={getDoctorProfileHospitalImage(hospital)}
          onBook={canBook ? () => onBook?.("hospital", hospital) : undefined} />;
      })}
      {doctor.modes.video && <DoctorProfileConsultationCard title="Video consultation" doctor={doctor} mode="video"
        specialities={listedSpecialities}
        image={{ src: "/images/profile-locations/video-consultation-angled.webp", alt: "Doctor on a smartphone video consultation" }}
        onBook={onBook && bookingDoctor ? () => onBook("video", bookingDoctor.hospital) : undefined} />}
    </ul>
  </section>;
}
