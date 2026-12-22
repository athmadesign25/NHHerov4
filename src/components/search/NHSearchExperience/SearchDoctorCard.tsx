import Image from "next/image";
import Link from "next/link";
import { Briefcase, MapPin, Video } from "lucide-react";
import { doctorCardBookingHref, doctorCardProfileHref } from "@/features/search/doctorCardProfile";
import type { DoctorCardData } from "./searchData";
import styles from "./NHSearchExperience.module.css";

interface Props {
  doctor: DoctorCardData;
  selectedLocation: string;
  visitMode?: "video" | "hospital";
  isVideoContext?: boolean;
  single?: boolean;
  onShowVideo?: () => void;
}

function formatExperienceText(exp: string) {
  const cleaned = exp.replace(/\s+(?:of )?experience$/i, "").replace(/years?/i, "yrs").trim();
  return `${cleaned} of experience`;
}

export default function SearchDoctorCard({ doctor, selectedLocation, visitMode, isVideoContext, single, onShowVideo }: Props) {
  const video = visitMode ? visitMode === "video" :
    doctor.consultationType === "video" || isVideoContext || doctor.isVideoConsult;
  const mode = visitMode ?? (video ? "video" : undefined);
  const city = visitMode ? doctor.city : "";
  // The city already appears in the tag. Keep the full affiliation for booking.
  const suffix = city && `, ${city}`;
  const hospital = suffix && doctor.hospital.endsWith(suffix)
    ? doctor.hospital.slice(0, -suffix.length)
    : doctor.hospital;
  const TagIcon = video ? Video : MapPin;
  const DoctorName = visitMode === "video" && !onShowVideo ? "h4" : "h3";
  const longName = doctor.name.length > 18;
  const imageSizes = onShowVideo ? "(max-width: 560px) 64px, 320px"
    : single ? "(max-width: 640px) 90vw, 580px"
    : "(max-width: 560px) 90vw, (max-width: 1024px) 45vw, 320px";

  return (
    <div className={`${styles.refDoctorCard} ${single ? styles.refDocCardSingle : ""}`} data-preview={onShowVideo ? "video" : undefined}>
      {onShowVideo ? (
        <button
          type="button"
          className={styles.refDocCardProfileLink}
          onClick={onShowVideo}
          aria-label={`See video consultations with ${doctor.name}${city ? ", based in " + city : ""}`}
        />
      ) : (
        <Link
          href={doctorCardProfileHref(doctor, selectedLocation, mode)}
          className={styles.refDocCardProfileLink}
          aria-label={`View profile of ${doctor.name}`}
        />
      )}
      <div className={styles.refDocPhoto}>
        <Image src={doctor.image} alt={doctor.name} fill sizes={imageSizes}
          className={styles.refDocFullImage} draggable={false} />
      </div>
      {(video || city) && (
        <span className={styles.refDocTag} title={video ? "Video consultation available" : undefined}>
          <TagIcon aria-hidden="true" />
          {city || "Video"}
        </span>
      )}
      <div className={styles.refDocOverlayContent}>
        <div className={styles.refDocBottomFlex}>
          <div className={styles.refDocTextCol}>
            <DoctorName
              className={`${styles.refDocName} ${visitMode || longName ? styles.refDocNameMultiLine : styles.refDocNameSingleLine}`}
              title={doctor.name}
            >
              {doctor.name}
            </DoctorName>
            <div className={styles.refDocSpecialty} title={doctor.speciality}>{doctor.speciality}</div>
            {!onShowVideo && doctor.experience && (
              <div className={styles.refDocExpRow}>
                <Briefcase size={12} className={styles.refDocExpIcon} aria-hidden="true" />
                <span>{formatExperienceText(doctor.experience)}</span>
              </div>
            )}
            {!onShowVideo && hospital && (
              <div
                className={`${styles.refDocHospital} ${longName ? styles.refDocHospitalSingleLine : styles.refDocHospitalTwoLines}`}
                title={doctor.hospital}
              >
                {hospital}
              </div>
            )}
          </div>
          <Link
            href={doctorCardBookingHref(doctor, selectedLocation, mode)}
            className={styles.refBookBtnWhite}
            aria-label={`Book ${video ? "a video consultation" : "an appointment"} with ${doctor.name}`}
          >
            {visitMode === "video" ? "Book video" : visitMode ? "Book visit" : "Book"}
          </Link>
        </div>
      </div>
    </div>
  );
}
