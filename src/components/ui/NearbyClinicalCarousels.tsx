"use client";

import sectionButton from "./SectionButton.module.css";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import actionStyles from "@/components/layout/navigation/MenuAction.module.css";
import Link from "next/link";
import { procedureDoctorBookingHref } from "@/app/procedures/bookingLinks";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { facilityCarouselSlides } from "@/components/facility/facilityCarouselSlides";
import { HospitalCard } from "@/components/ui/HospitalCarousel";
import carouselStyles from "@/components/ui/HospitalCarousel.module.css";
import { HospitalItem } from "@/data/hospitalsData";
import { useCarouselPeekHint } from "@/lib/useCarouselPeekHint";
import styles from "./NearbyClinicalCarousels.module.css";
import WholeCardCarousel from "./WholeCardCarousel";

function useCarouselShowingCount(total: number, trackRef: React.RefObject<HTMLDivElement | null>) {
  const [shownCount, setShownCount] = useState(() => Math.min(3, total));
  const [activeIndex, setActiveIndex] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const syncVisibleCount = useCallback(() => {
    const track = trackRef.current;
    if (!track || total === 0) {
      setShownCount(0);
      return;
    }
    const slides = track.children;
    if (!slides || slides.length === 0) return;
    const firstSlide = slides[0] as HTMLElement;
    const secondSlide = slides[1] as HTMLElement | undefined;
    const step = secondSlide ? secondSlide.offsetLeft - firstSlide.offsetLeft : firstSlide.offsetWidth;
    const visibleSlots = Math.max(1, Math.floor((track.clientWidth + 18) / Math.max(step, 1)));
    const scrolledSlides = step > 0 ? Math.round(track.scrollLeft / step) : 0;
    const nextShown = Math.min(total, Math.max(visibleSlots, scrolledSlides + visibleSlots));
    setShownCount(nextShown);
    setActiveIndex(Math.min(Math.max(scrolledSlides, 0), Math.max(0, total - 1)));
    setAtStart(track.scrollLeft <= 1);
    setAtEnd(track.scrollLeft >= track.scrollWidth - track.clientWidth - 1);
  }, [total, trackRef]);

  useEffect(() => {
    syncVisibleCount();
    window.addEventListener("resize", syncVisibleCount, { passive: true });
    return () => window.removeEventListener("resize", syncVisibleCount);
  }, [syncVisibleCount]);

  const scrollToSlide = (index: number) => {
    const track = trackRef.current;
    const target = track?.children[index] as HTMLElement | undefined;
    if (track && target) track.scrollTo({ left: target.offsetLeft - (track.firstElementChild as HTMLElement).offsetLeft, behavior: "smooth" });
    setActiveIndex(index);
  };
  return { shownCount, syncVisibleCount, atStart, atEnd, activeIndex, scrollToSlide };
}

export interface SpecialistCarouselItem {
  name: string;
  designation?: string;
  speciality?: string;
  experience: string;
  hospital: string;
  image: string;
  profileHref?: string;
  actionHref?: string;
}

export interface NearbySpecialistsCarouselProps {
  id?: string;
  title?: string;
  subtitle?: string;
  doctors: SpecialistCarouselItem[];
  specialityFilter?: string;
  directoryHref?: string;
  actionLabel?: string;
  actionIcon?: React.ReactNode;
  defaultVisible?: boolean;
  hideCount?: boolean;
  sideControls?: boolean;
  viewAllHref?: string;
  sectionActions?: boolean;
}

export function NearbySpecialistsCarousel({
  id = "specialists",
  title = "Consult Senior Specialists",
  subtitle = "Our senior surgeons and clinical specialists bring decades of experience, board certifications, and high procedural success rates.",
  doctors,
  specialityFilter = "",
  directoryHref,
  actionLabel = "Book",
  actionIcon,
  hideCount = true,
  sideControls = false,
  viewAllHref,
  sectionActions = false,
}: NearbySpecialistsCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { shownCount, syncVisibleCount, atStart, atEnd, activeIndex, scrollToSlide } = useCarouselShowingCount(doctors.length, trackRef);
  useCarouselPeekHint(trackRef, doctors.length);

  const handleScroll = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const scrollAmount = Math.max(track.clientWidth * 0.68, 280);
    track.scrollBy({ left: direction * scrollAmount, behavior: reduced ? "auto" : "smooth" });
  };

  const controls = (<div className={`${styles.controlsCol} ${sideControls && atStart && atEnd ? styles.controlsHidden : ""}`}>
          {!hideCount && doctors.length > 0 && (
            <span className={styles.resultsCountText}>
              Showing <strong>{shownCount}</strong> of <strong>{doctors.length}</strong>
            </span>
          )}

          <div className={styles.arrowsGroup}>
            <button
              type="button"
              className={styles.navArrowBtn}
              onClick={() => handleScroll(-1)}
              disabled={sideControls && atStart}
              aria-label="Previous specialists"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className={styles.navArrowBtn}
              onClick={() => handleScroll(1)}
              disabled={sideControls && atEnd}
              aria-label="Next specialists"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>);

  const doctorCards = doctors.map((doc, idx) => (
          <div key={`${doc.name}-${idx}`} className={styles.carouselSlide}>
            <div className={`${styles.doctorCard} ${doc.profileHref ? styles.linkedDoctorCard : ""}`}>
              {doc.profileHref && <Link href={doc.profileHref} className={styles.doctorProfileLink} aria-label={`View ${doc.name}’s profile`} />}
              {doc.image ? <Image
                src={doc.image}
                alt={doc.name}
                fill
                sizes="(max-width: 640px) 80vw, 300px"
                className={styles.doctorImage}
                loading="eager"
              /> : <div className={styles.doctorInitials} aria-hidden="true">{doc.name.replace(/^Dr\.?\s*/i, "").split(/\s+/).slice(0, 2).map(part => part[0]).join("")}</div>}
              <div className={styles.doctorSoftScrim} />
              <div className={styles.doctorOverlayContent}>
                <div className={styles.doctorBottomFlex}>
                  <div className={styles.doctorTextCol}>
                    <h3 className={styles.doctorName} title={doc.name}>
                      {doc.name}
                    </h3>
                    <div className={styles.doctorSpec}>
                      {doc.speciality || doc.designation || specialityFilter}
                    </div>
                    <div className={styles.doctorExp}>{doc.experience}</div>
                    <div className={styles.doctorHosp} title={doc.hospital}>
                      {doc.hospital}
                    </div>
                  </div>

                  {doc.actionHref?.startsWith("tel:") ? <a href={doc.actionHref} className={styles.bookBtn} aria-label={`Call about ${doc.name}`}>
                    {actionIcon}<span>{actionLabel}</span>
                  </a> : <Link href={doc.actionHref ?? directoryHref ?? procedureDoctorBookingHref(doc.name)} className={styles.bookBtn}>
                    {actionIcon}<span>{actionLabel}</span>
                  </Link>}
                </div>
              </div>
            </div>
          </div>
        ));

  return (
    <section id={id} className={`${styles.carouselSection} ${sideControls ? styles.sideControls : ""}`}>
      <div className={styles.headerRow}>
        <div className={styles.headerTextCol}>
          <h2 className={styles.sectionTitle}>{title}</h2>
          <p className={styles.sectionSubtitle}>{subtitle}</p>
        </div>

        {!sideControls && controls}
      </div>

      {sideControls ? <WholeCardCarousel label="Specialists">{doctorCards}</WholeCardCarousel> : <div ref={trackRef} className={styles.carouselTrack} onScroll={syncVisibleCount}>
        {doctorCards}
      </div>}

      {!sideControls && doctors.length > 1 && <div className={styles.mobileDotsRow} role="tablist" aria-label="Specialists pagination">
        {doctors.map((doctor, index) => <button key={`${doctor.name}-${index}`} type="button" role="tab" aria-selected={activeIndex === index} aria-label={`Doctor ${index + 1} of ${doctors.length}`} className={`${styles.mobileDot} ${activeIndex === index ? styles.mobileDotActive : ""}`} onClick={() => scrollToSlide(index)} />)}
      </div>}
      <div className={`${styles.footerLinkRow} ${sectionActions ? styles.sectionActionFooter : ""}`}>
        <Link
          href={
            viewAllHref ?? directoryHref ?? (specialityFilter
              ? `/doctors?speciality=${encodeURIComponent(specialityFilter)}`
              : "/doctors")
          }
          className={sectionActions ? sectionButton.button : sideControls ? actionStyles.action : styles.viewAllTextLink}
        >
          <span className={!sectionActions && sideControls ? actionStyles.label : undefined}>{sideControls ? "View all doctors" : "View All Doctors"}</span>
        </Link>
      </div>
    </section>
  );
}

export interface NearbyCareCentresCarouselProps {
  id?: string;
  title?: string;
  subtitle?: string;
  hospitals: HospitalItem[];
  cardVariant?: "carousel" | "directory";
  viewAllHref?: string;
  headerAction?: React.ReactNode;
  controlsPosition?: "header" | "footer";
}

export function NearbyCareCentresCarousel({
  id = "hospitals",
  title = "Nearby Care Centres & Hospitals",
  subtitle = "Explore our multiple tertiary hospitals and specialized clinics across Bangalore and the Narayana Health network.",
  hospitals,
  cardVariant = "carousel",
  viewAllHref = "/hospitals/narayana-health-city-bangalore",
  headerAction,
  controlsPosition = "header",
}: NearbyCareCentresCarouselProps) {
  const cards = cardVariant === "directory"
    ? facilityCarouselSlides(hospitals)
    : hospitals.map((hospital, index) => ({ id: hospital.id,
        card: <HospitalCard hosp={hospital} cardIndex={index} isLight className={carouselStyles.cardCompact} /> }));
  const trackRef = useRef<HTMLDivElement>(null);
  const { syncVisibleCount, activeIndex, scrollToSlide } = useCarouselShowingCount(cards.length, trackRef);
  if (!cards.length) return null;

  const handleScroll = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const scrollAmount = Math.max(track.clientWidth * 0.68, 280);
    track.scrollBy({ left: direction * scrollAmount, behavior: "smooth" });
  };

  const controls = (
    <div className={styles.controlsCol}>
          <div className={styles.arrowsGroup}>
            <button
              type="button"
              className={styles.navArrowBtn}
              onClick={() => handleScroll(-1)}
              aria-label="Previous care centres"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className={styles.navArrowBtn}
              onClick={() => handleScroll(1)}
              aria-label="Next care centres"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
  );

  return (
    <section id={id} className={`${styles.carouselSection} ${controlsPosition === "footer" ? styles.footerControlsLayout : ""}`}>
      <div className={styles.headerRow}>
        <div className={styles.headerTextCol}>
          <h2 className={styles.sectionTitle}>{title}</h2>
          <p className={styles.sectionSubtitle}>{subtitle}</p>
        </div>

        {headerAction}
        {controlsPosition === "header" && controls}
      </div>

      <div ref={trackRef} className={styles.carouselTrack} onScroll={syncVisibleCount}>
        {cards.map(({ id, card }) => (
          <div key={id} className={styles.carouselSlide}>{card}</div>
        ))}
      </div>

      {cards.length > 1 && <div className={styles.mobileDotsRow} role="tablist" aria-label="Care centres pagination">
        {cards.map((slide, index) => <button key={slide.id} type="button" role="tab" aria-selected={activeIndex === index} aria-label={`Care centre ${index + 1} of ${cards.length}`} className={`${styles.mobileDot} ${activeIndex === index ? styles.mobileDotActive : ""}`} onClick={() => scrollToSlide(index)} />)}
      </div>}
      <div className={`${styles.footerLinkRow} ${controlsPosition === "footer" ? styles.footerWithControls : ""}`}>
        <Link href={viewAllHref} className={styles.viewAllTextLink}>
          <span>Explore All Care Centres</span>
        </Link>
        {controlsPosition === "footer" && controls}
      </div>
    </section>
  );
}
