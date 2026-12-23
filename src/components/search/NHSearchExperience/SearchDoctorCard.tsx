"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import { Briefcase, Building2, MapPin, Video } from "lucide-react";
import { doctorCardProfileHref } from "@/features/search/doctorCardProfile";
import { getDesign20DirectoryDoctor, resolveSearchCardBookingDoctor } from "@/features/search/design20Directory";
import { buildSearchUrl } from "@/features/search/searchTabs";
import { design20RequestedSelection } from "@/features/booking/design20/model";
import ExpandingDoctorBooking from "@/features/booking/designA/ExpandingDoctorBooking";
import { bookingButtonOrigin, type BookingButtonOrigin } from "@/features/booking/designA/sourceReveal";
import type { AppointmentSelection } from "@/features/booking/design7/model";
import type { BookingDoctorSummary } from "@/features/booking/types";
import { useSearchBookingVariant } from "./searchBookingVariant";
import { resolveHospitalArea, type DoctorCardData } from "./searchData";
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

function shortUnitName(hospital: string, area: string): string {
  const cleaned = hospital
    .replace(/,\s*(Bangalore|Bengaluru)\b/gi, "")
    .replace(/\bHSR\s*Bangalore\b/gi, "")
    .replace(new RegExp(`,?\\s*${area.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi"), "")
    .replace(/,\s*$/, "")
    .trim();
  if (/^narayana multispeciality hospital$/i.test(cleaned)) return "Narayana Hospital";
  if (/^narayana institute of cardiac sciences$/i.test(cleaned)) return "NICS Health City";
  if (/^mazumdar shaw medical cent(re|er)$/i.test(cleaned)) return "Mazumdar Shaw";
  return cleaned || hospital;
}

type ConsultBadgeMode = "both" | "in-person" | "video";

function consultationBadgeMode(
  doctor: DoctorCardData,
  isVideoContext?: boolean
): { mode: ConsultBadgeMode; title: string } {
  if (isVideoContext || doctor.consultationType === "video" || doctor.isVideoConsult) {
    return { mode: "video", title: "Video consultation available" };
  }
  if (doctor.consultationType === "in-person") {
    return { mode: "in-person", title: "In-person hospital or clinic visit" };
  }
  return { mode: "both", title: "Hospital visit and video consultation available" };
}

function matchHospitalName(cardHospital: string, bookingDoctor: BookingDoctorSummary): string {
  const locations = bookingDoctor.locations?.map((loc) => loc.name) ?? [bookingDoctor.hospital];
  if (!cardHospital) return bookingDoctor.hospital;
  const exact = locations.find((name) => name.toLowerCase() === cardHospital.toLowerCase());
  if (exact) return exact;
  const partial = locations.find(
    (name) =>
      name.toLowerCase().includes(cardHospital.toLowerCase()) ||
      cardHospital.toLowerCase().includes(name.toLowerCase())
  );
  return partial ?? bookingDoctor.hospital;
}

export default function SearchDoctorCard({
  doctor,
  selectedLocation,
  visitMode,
  isVideoContext,
  single,
  onShowVideo,
}: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const bookBtnRef = useRef<HTMLButtonElement>(null);
  const { variant: bookingVariant } = useSearchBookingVariant();
  const [bookingState, setBookingState] = useState<{
    bookingDoctor: BookingDoctorSummary;
    initialSelection: AppointmentSelection;
    returnTo: string;
    origin?: BookingButtonOrigin;
  } | null>(null);
  const [remembered, setRemembered] = useState<{
    variant: string;
    selection: AppointmentSelection;
  } | null>(null);
  const rememberedSelection = remembered?.variant === bookingVariant ? remembered.selection : null;

  const video = visitMode
    ? visitMode === "video"
    : doctor.consultationType === "video" || isVideoContext || doctor.isVideoConsult;
  const mode = visitMode ?? (video ? "video" : undefined);
  const city = visitMode ? doctor.city : "";
  // The city already appears in the tag. Keep the full affiliation for booking.
  const suffix = city && `, ${city}`;
  const hospital =
    suffix && doctor.hospital.endsWith(suffix)
      ? doctor.hospital.slice(0, -suffix.length)
      : doctor.hospital;
  const directoryMatch = getDesign20DirectoryDoctor(doctor.id, doctor.name);
  const allUnits = directoryMatch?.hospitals?.length ? directoryMatch.hospitals : [doctor.hospital];
  const extraUnitsCount = Math.max(0, allUnits.length - 1);
  const primaryArea = resolveHospitalArea(hospital, doctor.city);
  const compactUnit = primaryArea ? shortUnitName(hospital, primaryArea) : hospital;
  const consultBadge = consultationBadgeMode(doctor, isVideoContext);
  const TagIcon = video ? Video : MapPin;
  const DoctorName = visitMode === "video" && !onShowVideo ? "h4" : "h3";
  const longName = doctor.name.length > 18;
  const imageSizes = onShowVideo
    ? "(max-width: 560px) 64px, 320px"
    : single
      ? "(max-width: 640px) 90vw, 580px"
      : "(max-width: 560px) 90vw, (max-width: 1024px) 45vw, 320px";

  const handleOpenBooking = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();

      const bookingDoctor = resolveSearchCardBookingDoctor(doctor);
      const preferredMode = mode ?? (video ? "video" : "hospital");
      const matchedHospital = matchHospitalName(doctor.hospital, bookingDoctor);
      const query = new URLSearchParams({
        mode: preferredMode,
        hospital: matchedHospital,
      });

      const currentReturnTo =
        typeof window !== "undefined" &&
        (window.location.pathname === "/search" || window.location.pathname === "/search/doctors")
          ? `${window.location.pathname}${window.location.search}`
          : buildSearchUrl({ q: doctor.name, location: selectedLocation || doctor.city });

      setBookingState({
        bookingDoctor,
        initialSelection:
          rememberedSelection ?? design20RequestedSelection(bookingDoctor, query),
        returnTo: currentReturnTo,
        origin: bookingButtonOrigin(event.currentTarget),
      });
    },
    [doctor, mode, video, selectedLocation, rememberedSelection]
  );

  const handleCloseBooking = useCallback(() => {
    setBookingState(null);
  }, []);

  return (
    <>
      <div
        ref={cardRef}
        className={`${styles.refDoctorCard} ${single ? styles.refDocCardSingle : ""}`}
        data-preview={onShowVideo ? "video" : undefined}
        data-booking-active={bookingState ? true : undefined}
      >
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
          <Image
            src={doctor.image}
            alt={doctor.name}
            fill
            sizes={imageSizes}
            className={styles.refDocFullImage}
            draggable={false}
          />
        </div>
        {visitMode ? (
          (video || city) && (
            <span
              className={`${styles.refDocTag} ${styles.refDocChoiceTag}`}
              title={video ? "Video consultation available" : undefined}
            >
              <TagIcon aria-hidden="true" />
              {city || "Video"}
            </span>
          )
        ) : (
          <span className={styles.refDocTag} title={consultBadge.title}>
            {consultBadge.mode === "both" ? (
              <>
                <Building2 aria-hidden="true" />
                <span>Hospital</span>
                <span className={styles.refDocTagSep} aria-hidden="true">·</span>
                <Video aria-hidden="true" />
                <span>Video</span>
              </>
            ) : consultBadge.mode === "video" ? (
              <>
                <Video aria-hidden="true" />
                <span>Video consult</span>
              </>
            ) : (
              <>
                <Building2 aria-hidden="true" />
                <span>Hospital visit</span>
              </>
            )}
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
              <div className={styles.refDocSpecialty} title={doctor.speciality}>
                {doctor.speciality}
              </div>
              {!onShowVideo && doctor.experience && (
                <div className={styles.refDocExpRow}>
                  <Briefcase size={12} className={styles.refDocExpIcon} aria-hidden="true" />
                  <span>{formatExperienceText(doctor.experience)}</span>
                </div>
              )}
              {!onShowVideo && hospital && (
                <div
                  className={`${styles.refDocHospital} ${styles.refDocHospitalRow}`}
                  title={allUnits.join(" · ")}
                >
                  <MapPin size={12} className={styles.refDocLocIcon} aria-hidden="true" />
                  <span className={longName ? styles.refDocHospitalSingleLine : styles.refDocHospitalTwoLines}>
                    {primaryArea ? (
                      <>
                        <strong className={styles.refDocArea}>{primaryArea}</strong>
                        {compactUnit && compactUnit.toLowerCase() !== primaryArea.toLowerCase()
                          ? ` · ${compactUnit}`
                          : ""}
                        {extraUnitsCount > 0 ? ` (+${extraUnitsCount})` : ""}
                      </>
                    ) : (
                      <>
                        {hospital}
                        {extraUnitsCount > 0 ? ` (+${extraUnitsCount})` : ""}
                      </>
                    )}
                  </span>
                </div>
              )}
            </div>
            <button
              ref={bookBtnRef}
              type="button"
              onClick={handleOpenBooking}
              className={styles.refBookBtnWhite}
              aria-haspopup="dialog"
              aria-label={`Book ${video ? "a video consultation" : "an appointment"} with ${doctor.name}`}
            >
              {visitMode === "video" ? "Book video" : visitMode ? "Book visit" : "Book"}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {bookingState && (
          <ExpandingDoctorBooking
            key={`search-booking-${bookingState.bookingDoctor.id}-${bookingVariant}`}
            sourceCardRef={cardRef}
            buttonOrigin={bookingState.origin}
            returnFocusRef={bookBtnRef}
            doctor={bookingState.bookingDoctor}
            initialSelection={bookingState.initialSelection}
            entryHospital={bookingState.initialSelection.hospital}
            returnTo={bookingState.returnTo}
            resume={Boolean(rememberedSelection)}
            compactSpecialtyStep={bookingVariant === "v2"}
            onSelectionChange={(selection) =>
              setRemembered({ variant: bookingVariant, selection })
            }
            onClose={handleCloseBooking}
          />
        )}
      </AnimatePresence>
    </>
  );
}
