"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { facilityCarouselSlides } from "@/components/facility/facilityCarouselSlides";
import { HospitalCard } from "@/components/ui/HospitalCarousel";
import carouselStyles from "@/components/ui/HospitalCarousel.module.css";
import { HospitalItem } from "@/data/hospitalsData";
import { useCarouselPeekHint } from "@/lib/useCarouselPeekHint";
import styles from "./NearbyClinicalCarousels.module.css";

function useCarouselState(total: number, trackRef: React.RefObject<HTMLDivElement | null>) {
  const [activeIndex, setActiveIndex] = useState(0);

  const syncActiveIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track || total < 2) {
      setActiveIndex(0);
      return;
    }
    const first = track.children[0] as HTMLElement;
    const second = track.children[1] as HTMLElement;
    const step = second.offsetLeft - first.offsetLeft;
    const index = Math.round(track.scrollLeft / Math.max(step, 1));
    setActiveIndex(Math.min(Math.max(index, 0), total - 1));
  }, [total, trackRef]);

  const scrollToSlide = useCallback((idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const target = track.children[idx] as HTMLElement | undefined;
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
      setActiveIndex(idx);
    }
  }, [trackRef]);

  useEffect(() => {
    syncActiveIndex();
    window.addEventListener("resize", syncActiveIndex, { passive: true });
    return () => window.removeEventListener("resize", syncActiveIndex);
  }, [syncActiveIndex]);

  return { activeIndex, syncActiveIndex, scrollToSlide };
}

export interface SpecialistCarouselItem {
  name: string;
  designation?: string;
  speciality?: string;
  experience: string;
  hospital: string;
  image: string;
}

export interface NearbySpecialistsCarouselProps {
  id?: string;
  title?: string;
  subtitle?: string;
  doctors: SpecialistCarouselItem[];
  specialityFilter?: string;
  directoryHref?: string;
  actionLabel?: string;
  defaultVisible?: boolean;
}

export function NearbySpecialistsCarousel({
  id = "specialists",
  title = "Consult Senior Specialists",
  subtitle = "Our senior surgeons and clinical specialists bring decades of experience, board certifications, and high procedural success rates.",
  doctors,
  specialityFilter = "",
  directoryHref,
  actionLabel = "Book",
}: NearbySpecialistsCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const { activeIndex, syncActiveIndex, scrollToSlide } = useCarouselState(doctors.length, trackRef);
  useCarouselPeekHint(trackRef, doctors.length);
  if (!doctors.length) return null;

  const doctorsHref = directoryHref ?? (specialityFilter ? `/doctors?speciality=${encodeURIComponent(specialityFilter)}` : undefined);

  const handleScroll = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const scrollAmount = Math.max(track.clientWidth * 0.68, 280);
    track.scrollBy({ left: direction * scrollAmount, behavior: "smooth" });
  };

  return (
    <section id={id} className={styles.carouselSection}>
      <div className={styles.headerRow}>
        <div className={styles.headerTextCol}>
          <h2 className={styles.sectionTitle}>{title}</h2>
          <p className={styles.sectionSubtitle}>{subtitle}</p>
        </div>

        {doctors.length > 1 && (
          <div className={styles.controlsCol}>
            <div className={styles.arrowsGroup}>
              <button
                type="button"
                className={styles.navArrowBtn}
                onClick={() => handleScroll(-1)}
                aria-label="Previous specialists"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className={styles.navArrowBtn}
                onClick={() => handleScroll(1)}
                aria-label="Next specialists"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      <div ref={trackRef} className={styles.carouselTrack} onScroll={syncActiveIndex}>
        {doctors.map((doc, idx) => (
          <div key={`${doc.name}-${idx}`} className={styles.carouselSlide}>
            <div className={styles.doctorCard}>
              <Image
                src={doc.image || "/doctors/doc_vivek.jpg"}
                alt={doc.name}
                fill
                sizes="(max-width: 640px) 80vw, 300px"
                className={styles.doctorImage}
              />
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

                  <Link
                    href={doctorsHref ?? `/doctors?search=${encodeURIComponent(doc.name)}`}
                    className={styles.bookBtn}
                  >
                    {actionLabel}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {doctors.length > 1 && (
        <div className={styles.mobileDotsRow} role="tablist" aria-label="Specialists pagination">
          {doctors.map((_, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={activeIndex === idx}
              aria-label={`Doctor ${idx + 1} of ${doctors.length}`}
              className={`${styles.mobileDot} ${activeIndex === idx ? styles.mobileDotActive : ""}`}
              onClick={() => scrollToSlide(idx)}
            />
          ))}
        </div>
      )}

      <div className={styles.footerLinkRow}>
        <Link
          href={doctorsHref ?? "/doctors"}
          className={styles.viewAllTextLink}
        >
          <span>View All Doctors</span>
        </Link>
      </div>
    </section>
  );
}

export type NearbyCareCentresCarouselProps = {
  id?: string;
  title?: string;
  subtitle?: string;
  hospitals: HospitalItem[];
  cardVariant?: "carousel" | "directory";
};

export function NearbyCareCentresCarousel({
  id = "hospitals",
  title = "Nearby Care Centres & Hospitals",
  subtitle = "Explore our multiple tertiary hospitals and specialized clinics across Bangalore and the Narayana Health network.",
  hospitals,
  cardVariant = "carousel",
}: NearbyCareCentresCarouselProps) {
  const cards = cardVariant === "directory"
    ? facilityCarouselSlides(hospitals)
    : hospitals.map((hospital, index) => ({
        id: hospital.id,
        card: <HospitalCard hosp={hospital} cardIndex={index} isLight className={carouselStyles.cardCompact} />,
      }));
  const trackRef = useRef<HTMLDivElement>(null);
  const { activeIndex, syncActiveIndex, scrollToSlide } = useCarouselState(cards.length, trackRef);
  if (!cards.length) return null;

  const handleScroll = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const scrollAmount = Math.max(track.clientWidth * 0.68, 280);
    track.scrollBy({ left: direction * scrollAmount, behavior: "smooth" });
  };

  return (
    <section id={id} className={styles.carouselSection}>
      <div className={styles.headerRow}>
        <div className={styles.headerTextCol}>
          <h2 className={styles.sectionTitle}>{title}</h2>
          <p className={styles.sectionSubtitle}>{subtitle}</p>
        </div>

        {cards.length > 1 && (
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
        )}
      </div>

      <div ref={trackRef} className={styles.carouselTrack} onScroll={syncActiveIndex}>
        {cards.map(({ id, card }) => (
          <div key={id} className={styles.carouselSlide}>
            {card}
          </div>
        ))}
      </div>

      {cards.length > 1 && (
        <div className={styles.mobileDotsRow} role="tablist" aria-label="Care centres pagination">
          {cards.map(({ id }, idx) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeIndex === idx}
              aria-label={`Care centre ${idx + 1} of ${cards.length}`}
              className={`${styles.mobileDot} ${activeIndex === idx ? styles.mobileDotActive : ""}`}
              onClick={() => scrollToSlide(idx)}
            />
          ))}
        </div>
      )}

      <div className={styles.footerLinkRow}>
        <Link href="/hospitals-clinics" className={styles.viewAllTextLink}>
          <span>Explore All Care Centres</span>
        </Link>
      </div>
    </section>
  );
}
