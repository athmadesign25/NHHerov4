"use client";

import useSelectionDismiss from "@/components/ui/useSelectionDismiss";
import { useCallback, useEffect, useId, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronRight, UserRound } from "lucide-react";
import DoctorCardTags, { DoctorCardTagClearance, PreviouslyConsultedPill } from "./DoctorCardTags";
import { indiaDate } from "@/features/booking/appointmentTime";
import { doctorHospitals, readListingParams, withSelectedDoctorHospital, type ConsultationMode, type DoctorListingItem } from "@/features/search/doctorListing";
import { presentationDoctorName } from "@/features/design-preview/presentationCopy";
import { closestPreviewHospital, getDesign16HospitalPreview, nearestPreviewHospital } from "@/features/search/design16HospitalPreview";
import { specialtyPractices } from "@/features/booking/design20/specialtyPractices";
import { design17BookingUrl } from "@/features/search/design17Booking";
import { design17ProfileUrl } from "@/features/search/design17Profile";
import ProfileShare from "./ProfileShare";
import HospitalLocationMenu from "./HospitalLocationMenu";
import HospitalLocationOption from "./HospitalLocationOption";
import HospitalDirections from "@/features/booking/shared/HospitalDirections";
import NextAvailableSlot, { formatNextAppointment } from "./NextAvailableSlot";
import ClinicLocationName from "@/features/booking/shared/ClinicLocationName";
import SpecialitySummary from "./SpecialitySummary";
import { getDesign20Availability } from "@/features/search/design20Availability";
import { getDesign20CardContent } from "@/features/search/design20CardContent";
import { appointmentPricing } from "@/features/booking/design17/pricing";
import styles from "./DefaultDoctorCard.module.css";
import { cardLayoutTransition } from "./cardMotion";

interface Props {
  doctor: DoctorListingItem;
  mode: ConsultationMode;
  live: boolean;
  priority?: boolean;
  cardDesign?: "d17" | "d17-lite" | "d18" | "d20";
  listingReturnTo?: string;
  bookingDate?: string;
  bookedEarlier?: boolean;
  focusTerms?: string[];
  expandFromSurface?: boolean;
  bookingActive?: boolean;
  onBook: (event: MouseEvent, doctor: DoctorListingItem, mode: ConsultationMode, includeSlot: boolean) => void;
  onDetails: (doctor: DoctorListingItem) => void;
  onHospitalChange?: (hospital: string) => void;
}

/** Essential booking information first; clinical details stay available on demand. */
export default function DoctorCard({ doctor, mode, live, priority = false, cardDesign = "d17", listingReturnTo, bookingDate = "", bookedEarlier = false, focusTerms = [], expandFromSurface = false, bookingActive = false, onBook, onHospitalChange }: Props) {
  const doc = { ...doctor, name: presentationDoctorName(doctor.name) };
  const isDesign21 = new URLSearchParams(listingReturnTo?.split("?")[1] ?? "").get("design") === "d21";
  const showMobileHistory = isDesign21 && bookedEarlier;
  const reduced = useReducedMotion();
  // Shared-element motion belongs to opening a booking, not search/filter refreshes.
  const cardLayout = !reduced && (!isDesign21 || bookingActive);
  const officialPortrait = doc.img.startsWith("/images/doctors/d20-real/");
  const thumbnailPortrait = officialPortrait && !doc.img.includes("-profile.");
  const locations = doc.practiceLocations?.length ? doc.practiceLocations.map(location => location.hospital) : doctorHospitals(doc);
  const listingFilters = readListingParams(new URLSearchParams(listingReturnTo?.split("?")[1] ?? "")).filters;
  const requestedHospital = listingFilters.hospitals.length === 1
    ? locations.find(location => location === listingFilters.hospitals[0]) : undefined;
  const canChooseHospital = Object.keys(specialtyPractices(doc.id) ?? {}).length > 1;
  const [selectedHospital, setSelectedHospital] = useState("");
  const [locOpen, setLocOpen] = useState(false);
  const afterSelection = useSelectionDismiss(locOpen);
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const hasPhoto = Boolean(doc.img) && failedImage !== doc.img;
  const [announcement, setAnnouncement] = useState("");
  const locationRef = useRef<HTMLDivElement>(null);
  const locationButtonRef = useRef<HTMLButtonElement>(null);
  const popId = useId();
  const nameId = useId();
  const slotId = useId();
  const closestHospital = closestPreviewHospital(locations, doc.practiceLocations);
  const activeHospital = locations.includes(selectedHospital) ? selectedHospital
    : requestedHospital ?? closestHospital ?? (locations.includes(doc.hospital) ? doc.hospital : locations[0] ?? "");
  const hospitalNameSplit = activeHospital.lastIndexOf(" ");
  const activePractice = doc.practiceLocations?.find(location => location.hospital === activeHospital);
  const bookingDoctor = activePractice ? {
    ...doc, hospital: activePractice.hospital, city: activePractice.city,
    availability: activePractice.availability, fee: activePractice.fee,
  } : withSelectedDoctorHospital(doc, [activeHospital]);
  const nearestHospital = nearestPreviewHospital(locations, doc.practiceLocations);
  const availabilityFilter = listingFilters.availability;
  const consultationModes = ([mode, mode === "hospital" ? "video" : "hospital"] as ConsultationMode[])
    .filter(value => doc.modes[value] !== false);
  const availability = consultationModes.map(value => ({ mode: value, slot: getDesign20Availability(bookingDoctor, value, bookingDate, availabilityFilter) }));
  const unavailableLabel = (value: ConsultationMode) => doc.modes[value] === true
    ? availabilityFilter === "week" && !bookingDate ? "No slots this week" : bookingDate || availabilityFilter !== "any" ? "No slots for this date" : "Check availability"
    : "Contact hospital";
  const canBook = !live && doc.modes[mode] === true;
  const selectedSlot = availability.find(option => option.mode === mode)?.slot;
  const requestedDate = bookingDate || (availabilityFilter === "today" ? indiaDate(new Date()) : availabilityFilter === "tomorrow" ? indiaDate(new Date(), 1) : selectedSlot ? indiaDate(selectedSlot) : indiaDate(new Date()));
  const url = design17BookingUrl(bookingDoctor, mode, requestedDate, new Date(), cardDesign, listingReturnTo);
  const profileDate = new URLSearchParams(url.split("?")[1]).get("date") ?? "";
  const profileUrl = design17ProfileUrl(bookingDoctor, mode, profileDate, live, cardDesign, listingReturnTo);
  const content = getDesign20CardContent(doc, { specialties: listingFilters.specialties, focusTerms, languages: listingFilters.languages });
  const experienceYears = content.experienceValue?.match(/\d+(?:\.\d+)?/)?.[0];
  const hasFee = /\d/.test(bookingDoctor.fee);
  const fee = hasFee ? appointmentPricing(bookingDoctor.fee).base : "Confirm fee";

  useEffect(() => { setSelectedHospital(""); setLocOpen(false); setAnnouncement(""); }, [doc.hospital]);

  useEffect(() => { setAnnouncement(""); }, [mode]);

  const chooseLocation = (hospital: string) => {
    const practice = doc.practiceLocations?.find(location => location.hospital === hospital);
    const selected = practice ? { ...doc, ...practice } : withSelectedDoctorHospital(doc, [hospital]);
    const next = getDesign20Availability(selected, mode, bookingDate, availabilityFilter);
    setSelectedHospital(hospital);
    setAnnouncement(`${hospital} selected. ${next ? `Next appointment ${formatNextAppointment(next)}.` : "Check appointment availability."} ${selected.fee ? `Consultation fee ${selected.fee}.` : "Contact NH to confirm the fee."}`);
    onHospitalChange?.(hospital);
    afterSelection(hospital !== activeHospital, () => {
      setLocOpen(false);
      locationButtonRef.current?.focus({ preventScroll: true });
    });
  };

  const closeLocations = useCallback(() => setLocOpen(false), []);
  const mobileHospitalName = <span className={styles.mobileHospitalName}>
    <ClinicLocationName location={activeHospital || "Contact NH for hospital details"} truncate className={styles.mobileHospitalLabel} />
    <span className={styles.mobileHospitalMeta}>
      {locations.length > 1 && canChooseHospital && <span className={styles.moreLocations} aria-hidden>+{locations.length - 1} more<ChevronDown className={styles.hospitalChevron} size={14} aria-hidden /></span>}
    </span>
  </span>;

  return <motion.article aria-labelledby={nameId} className={styles.card} data-doctor-card data-locations-open={locOpen || undefined} data-expanding-preview={expandFromSurface || undefined}
    layoutId={cardDesign === "d20" && cardLayout && !expandFromSurface ? `d20-card-${doc.id}` : undefined}
    initial={reduced || isDesign21 ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25, ease: [.22, 1, .36, 1] }}>
    {doc.isExecutive && <DoctorCardTags />}
    <div className={styles.overview}>
    <div className={styles.portraitStack}>
    <div className={`${styles.portrait} ${officialPortrait ? styles.officialPortrait : ""} ${thumbnailPortrait ? styles.thumbnailPortrait : ""}`}>
      <Link href={profileUrl} className={hasPhoto ? styles.photoFrame : styles.portraitFallback}
        aria-label={`View profile of ${doc.name}`} tabIndex={-1}>
        {hasPhoto
          ? <Image src={doc.img} alt="" fill sizes={isDesign21 ? "(max-width: 767px) 60vw, (max-width: 1199px) 48vw, (max-width: 1519px) 36vw, 408px" : "(max-width: 639px) calc(100vw - 32px), (max-width: 1199px) 48vw, (max-width: 1519px) 36vw, 408px"} loading={priority ? "eager" : "lazy"} className={styles.photo} onError={() => setFailedImage(doc.img)} />
          : <><UserRound size={64} strokeWidth={1} aria-hidden /><span>Photo unavailable</span></>}
      </Link>
      {hasPhoto && thumbnailPortrait && <Image src={doc.img} alt="" fill sizes={isDesign21 ? "(max-width: 767px) 100vw, 408px" : "(max-width: 639px) 100vw, 408px"} className={styles.photoAmbient} aria-hidden />}
    </div>
    </div>
    <span className={styles.scrim} aria-hidden />
    <ProfileShare className={styles.share} doctorName={doc.name} profileUrl={profileUrl} />
    <header className={styles.identity}>
      {showMobileHistory && <div className={styles.mobileHistory}>
        {doc.isExecutive && <DoctorCardTagClearance />}
        <PreviouslyConsultedPill />
      </div>}
      <div className={styles.identityText}>
        <h2 id={nameId} className={styles.name} aria-label={doc.name}>
          {doc.isExecutive && !showMobileHistory && <DoctorCardTagClearance />}
          <motion.span layout={cardLayout ? "position" : false} layoutId={cardDesign === "d20" && cardLayout ? `d20-name-${doc.id}` : undefined} transition={{ layout: cardLayoutTransition }}>
            <Link href={profileUrl} className={styles.nameLink} aria-label={`View profile of ${doc.name}`}>
              {/* The word joiner keeps the chevron with the end of a wrapped name. */}
              <span>{doc.name.replace(/^Dr\.\s+/, "Dr.\u00a0")}</span><span className={styles.nameCue} aria-hidden="true">{"\u2060"}<ChevronRight size={20} /></span>
            </Link>
            {bookedEarlier && <PreviouslyConsultedPill inHeading />}
          </motion.span>
        </h2>
        {(content.speciality || content.experienceValue) && <div className={styles.identityMeta}>
          {content.speciality && <SpecialitySummary text={content.speciality} profileUrl={profileUrl} nameId={nameId} animateLayout={cardLayout}
            layoutId={cardDesign === "d20" && cardLayout ? `d20-speciality-${doc.id}` : undefined} />}
          {experienceYears && <span className={styles.experience} aria-label={`${experienceYears}+ years ${content.experienceLabel}`}>
            {content.speciality && <span className={styles.metaSeparator} aria-hidden>·</span>}
            <span>{experienceYears}+ yrs</span>
          </span>}
        </div>}
        <Link href={profileUrl} className={`${styles.expertise} ${styles.expertiseText} ${styles.expertiseLink}`}
          aria-describedby={nameId} tabIndex={-1}>Expertise: {content.fullExpertise.join(" · ") || "Not listed"}</Link>
        {content.language && <p className={styles.languageMatch}>Speaks {content.language}</p>}
      </div>
    </header>
    </div>
    <motion.div className={styles.body} layoutId={cardDesign === "d20" && cardLayout && !expandFromSurface ? `d20-summary-${doc.id}` : undefined} transition={{ layout: cardLayoutTransition }}>
      {/* The booking container grows into the slot panel; the portrait and
          identity stay stationary beneath the backdrop throughout the morph. */}
      {expandFromSurface && <div className={styles.morphSurface} aria-hidden data-booking-source-surface />}
      <div className={styles.location} ref={locationRef} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setLocOpen(false); }}>
        <div className={styles.hospitalRow}>
          {locations.length > 1 && canChooseHospital ? <button ref={locationButtonRef} type="button" className={`${styles.hospital} ${styles.hospitalSelector}`}
            aria-expanded={locOpen} aria-controls={popId}
            aria-label={`${activeHospital}. Change hospital or clinic for ${doc.name}, ${locations.length} locations`} onClick={() => setLocOpen(previous => !previous)}>
            <Image src="/icons/doctor-card/location.svg" alt="" width={16} height={16} className={styles.locationIcon} /><span className={styles.desktopHospitalName}>{activeHospital.slice(0, hospitalNameSplit + 1)}<span className={styles.hospitalNameEnd}>{activeHospital.slice(hospitalNameSplit + 1)}{" "}<span className={styles.moreLocations} aria-hidden>· +{locations.length - 1} more<ChevronDown className={styles.hospitalChevron} size={14} aria-hidden /></span></span></span>
            {mobileHospitalName}
          </button> : <p className={styles.hospital} title={activeHospital}><Image src="/icons/doctor-card/location.svg" alt="" width={16} height={16} className={styles.locationIcon} /><span className={styles.desktopHospitalName}><ClinicLocationName location={activeHospital || "Contact NH for hospital details"} /></span>{mobileHospitalName}</p>}
          <HospitalDirections location={activeHospital} distanceKm={activePractice?.distanceKm} />
        </div>
        <AnimatePresence>{locOpen && <HospitalLocationMenu id={popId} label={`Practice locations for ${doc.name}`}
          anchorRef={locationRef} triggerRef={locationButtonRef} onClose={closeLocations}>
          {locations.map(hospital => {
            const practice = doc.practiceLocations?.find(location => location.hospital === hospital);
            const distance = practice?.distanceKm ?? getDesign16HospitalPreview(hospital)?.distanceKm;
            const practiceDoctor = practice ? { ...doc, ...practice } : withSelectedDoctorHospital(doc, [hospital]);
            return <HospitalLocationOption key={hospital} name={hospital} selected={hospital === activeHospital}
              nearest={hospital === nearestHospital} distanceKm={distance} onSelect={() => chooseLocation(hospital)}>
              {consultationModes.map(value => <NextAvailableSlot key={value} mode={value}
                slot={getDesign20Availability(practiceDoctor, value, bookingDate, availabilityFilter)} emptyLabel={unavailableLabel(value)} />)}
            </HospitalLocationOption>;
          })}
        </HospitalLocationMenu>}</AnimatePresence>
      </div>
      <div className={styles.bookingGroup}>
        <div className={styles.availability} id={slotId}>
          <p className={styles.availabilityLabel}><Image src="/icons/doctor-card/slot.svg" alt="" width={16} height={16} />Next available at</p>
          <div className={styles.consultationOptions} role="list" aria-label={`Next availability for ${doc.name}`}>
            {availability.map(option => <NextAvailableSlot key={option.mode} mode={option.mode} slot={option.slot} emptyLabel={unavailableLabel(option.mode)} listItem />)}
          </div>
        </div>
        <footer className={styles.footer}>
          <motion.div layout={cardLayout ? "position" : false} layoutId={cardDesign === "d20" && cardLayout ? `d20-fee-${doc.id}` : undefined} transition={{ layout: cardLayoutTransition }} className={styles.fee} aria-label={`${fee}${hasFee ? " onwards" : ""}`}><span className={styles.feeAmount}>{fee}</span>{hasFee && <span className={styles.label}>onwards</span>}</motion.div>
          <motion.div className={styles.bookSlot} layout={cardLayout ? "position" : false} layoutId={cardDesign === "d20" && cardLayout ? `d20-action-${doc.id}` : undefined} transition={{ layout: cardLayoutTransition }}>
            {canBook ? <Link href={selectedHospital === activeHospital ? `${url}&bookingPractice=1` : url} data-book-doctor={doc.id} onClick={event => onBook(event, bookingDoctor, mode, false)} className={styles.book} aria-label={`Book appointment with ${doc.name}`} aria-describedby={slotId}><span className={styles.bookContent}>Book appointment</span></Link>
            : <a href="tel:18602080208" className={styles.book} aria-label={`Contact hospital about ${doc.name}`}><span className={styles.bookContent}>Contact hospital</span></a>}
          </motion.div>
        </footer>
      </div>
    </motion.div>
    <p className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">{announcement}</p>
  </motion.article>;
}
