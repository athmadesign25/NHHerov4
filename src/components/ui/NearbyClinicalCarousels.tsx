"use client";

import SectionLink from "@/components/ui/SectionLink";
import CarouselPagination from "@/components/ui/CarouselPagination";
import RailScrollButton from "./RailScrollButton";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import Link from "next/link";
import { doctorCardBookingHref } from "@/features/search/doctorCardProfile";
import { facilityCarouselSlides } from "@/components/facility/facilityCarouselSlides";
import { HospitalCard } from "@/components/ui/HospitalCarousel";
import carouselStyles from "@/components/ui/HospitalCarousel.module.css";
import { HospitalItem } from "@/data/hospitalsData";
import useMouseDragScroll from "./useMouseDragScroll";
import { useCarouselPeekHint } from "@/lib/useCarouselPeekHint";
import styles from "./NearbyClinicalCarousels.module.css";
import HorizontalMediaRail from "./HorizontalMediaRail";

function useCarouselShowingCount(total: number, trackRef: React.RefObject<HTMLDivElement | null>) {
  const [shownCount, setShownCount] = useState(() => Math.min(3, total));
  const [positionCount, setPositionCount] = useState(total);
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
    const distance = track.scrollWidth - track.clientWidth;
    setPositionCount(Math.min(total, 1 + Math.ceil(Math.max(0, distance - 1) / Math.max(step, 1))));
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
    if (track && target) track.scrollTo({
      left: target.offsetLeft - (track.firstElementChild as HTMLElement).offsetLeft,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
    setActiveIndex(index);
  };
  return { shownCount, positionCount, syncVisibleCount, atStart, atEnd, activeIndex, scrollToSlide };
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
  const doctorCards = doctors.map((doc, idx) => (
    <div key={`${doc.name}-${idx}`} className={`${styles.doctorCard} ${doc.profileHref ? styles.linkedDoctorCard : ""}`}>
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
          </a> : <Link href={doc.actionHref ?? directoryHref ?? doctorCardBookingHref(doc)} className={styles.bookBtn}>
            {actionIcon}<span>{actionLabel}</span>
          </Link>}
        </div>
      </div>
    </div>
  ));

  return (
    <ClinicalCardCarousel
      id={id} title={title} subtitle={subtitle} itemLabel="specialists"
      sideControls={sideControls} hideCount={hideCount}
      sectionActions={sectionActions}
      directoryLink={{
        label: "View all doctors",
        href: viewAllHref ?? directoryHref ?? (specialityFilter
          ? `/doctors?speciality=${encodeURIComponent(specialityFilter)}`
          : "/doctors"),
      }}
    >
      {doctorCards}
    </ClinicalCardCarousel>
  );
}

export function ClinicalCardCarousel({
  id, title, subtitle, itemLabel, children, filterBar, directoryLink, sectionActions, hideCount = true, sideControls = false,
}: {
  id: string;
  title: string;
  subtitle?: string;
  itemLabel: string;
  children: React.ReactNode;
  filterBar?: React.ReactNode;
  directoryLink?: { href: string; label: string };
  sectionActions?: boolean;
  hideCount?: boolean;
  sideControls?: boolean;
}) {
  const count = React.Children.count(children);
  const slides = React.Children.map(children, child => <div className={styles.carouselSlide}>{child}</div>);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { shownCount, positionCount, syncVisibleCount, atStart, atEnd, activeIndex, scrollToSlide } = useCarouselShowingCount(count, trackRef);
  useCarouselPeekHint(trackRef, count);
  useMouseDragScroll(trackRef, count);

  const handleScroll = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const first = track.children[0] as HTMLElement;
    const second = track.children[1] as HTMLElement | undefined;
    if (!second) return;
    track.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft), behavior: reduced ? "instant" : "smooth" });
  };

  const controls = (
    <div className={styles.controlsCol}>
      {!hideCount && count > 0 && (
        <span className={styles.resultsCountText}>
          Showing <strong>{shownCount}</strong> of <strong>{count}</strong>
        </span>
      )}
      {positionCount > 1 && (
        <div className={styles.arrowsGroup}>
          <RailScrollButton direction="previous" placement="top" aria-label={`Previous ${itemLabel}`}
            aria-controls={`${id}-rail`} onClick={() => handleScroll(-1)} disabled={atStart} />
          <RailScrollButton direction="next" placement="top" aria-label={`Next ${itemLabel}`}
            aria-controls={`${id}-rail`} onClick={() => handleScroll(1)} disabled={atEnd} />
        </div>
      )}
    </div>
  );

  return (
    <section id={id} className={`${styles.carouselSection} ${sideControls ? styles.sideControls : ""}`}>
      <div className={styles.headerRow}>
        <div className={styles.headerTextCol}>
          <h2 id={`${id}-heading`} className={styles.sectionTitle}>{title}</h2>
          {subtitle && <p className={styles.sectionSubtitle}>{subtitle}</p>}
        </div>

        {!sideControls && (!hideCount || positionCount > 1) && controls}
      </div>

      {filterBar}

      {sideControls ? <div className={styles.edgeSpecialists}><HorizontalMediaRail
        id={`${id}-rail`} labelledBy={`${id}-heading`} itemLabel={itemLabel} variant="edge" pagination>{slides}</HorizontalMediaRail></div> : <div
        ref={trackRef} id={`${id}-rail`} className={`${styles.carouselTrack} ${styles.specialistTrack}`}
        data-lenis-prevent-horizontal onScroll={syncVisibleCount} aria-labelledby={`${id}-heading`}
        role="group" tabIndex={positionCount > 1 ? 0 : undefined}
        onKeyDown={event => {
          if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            handleScroll(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        {slides}
      </div>}

      {!sideControls && positionCount > 1 && <div className={styles.mobileDotsRow}>
        <CarouselPagination count={positionCount} activeIndex={atEnd ? positionCount - 1 : Math.min(activeIndex, positionCount - 1)} onSelect={scrollToSlide} label={itemLabel} controls={`${id}-rail`} />
      </div>}
      {directoryLink && (
        <div className={`${styles.footerLinkRow} ${sectionActions ? styles.sectionActionFooter : ""}`}>
          <SectionLink href={directoryLink.href}>{directoryLink.label}</SectionLink>
        </div>
      )}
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
  viewAllHref = "/hospitals-clinics",
  headerAction,
  controlsPosition = "header",
}: NearbyCareCentresCarouselProps) {
  const cards = cardVariant === "directory"
    ? facilityCarouselSlides(hospitals)
    : hospitals.map((hospital, index) => ({ id: hospital.id,
        card: <HospitalCard hosp={hospital} cardIndex={index} isLight className={carouselStyles.cardCompact} /> }));
  const trackRef = useRef<HTMLDivElement>(null);
  const { syncVisibleCount, atStart, atEnd, activeIndex, scrollToSlide } = useCarouselShowingCount(cards.length, trackRef);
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
            <RailScrollButton direction="previous" placement="top" aria-label="Previous care centres" onClick={() => handleScroll(-1)} disabled={atStart} />
            <RailScrollButton direction="next" placement="top" aria-label="Next care centres" onClick={() => handleScroll(1)} disabled={atEnd} />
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
        <SectionLink href={viewAllHref}>Explore all care centres</SectionLink>
        {controlsPosition === "footer" && controls}
      </div>
    </section>
  );
}
