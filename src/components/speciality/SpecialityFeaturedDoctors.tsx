"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { getSpecialityFeaturedDoctors } from "@/data/specialityFeaturedDoctors";
import { useFeaturedDoctorsCarousel } from "@/lib/useFeaturedDoctorsCarousel";
import styles from "./SpecialityDesign2.module.css";

export default function SpecialityFeaturedDoctors({ slug, isCardiac }: { slug: string; isCardiac: boolean }) {
  const featuredDoctors = getSpecialityFeaturedDoctors(slug, isCardiac);
  const isSingle = featuredDoctors.length === 1;
  const isMulti = featuredDoctors.length > 2;
  const { activeIndex, canScrollLeft, canScrollRight, trackRef, cardRefs, handleScroll, scrollTo, scrollPrev, scrollNext } =
    useFeaturedDoctorsCarousel(slug);

  return (
    <>
      <div className={`${styles.featuredDoctorsCarouselWrapper} ${isMulti ? styles.edgeFadeWrap : ""}`}>
        {isMulti && (
          <button
            type="button"
            className={`${styles.arrowBtn} ${styles.arrowBtnLeft} ${styles.desktopOnly}`}
            onClick={scrollPrev}
            disabled={!canScrollLeft}
            aria-label="Previous featured doctors"
          >
            <ChevronLeft size={22} strokeWidth={2} />
          </button>
        )}

        <div
          className={`${styles.featuredDoctorsContainer} ${isSingle ? styles.featuredDoctorsContainerSingle : ""} ${isMulti ? styles.featuredDoctorsContainerCarousel : ""}`}
          ref={trackRef}
          onScroll={handleScroll}
          data-lenis-prevent-horizontal={canScrollLeft || canScrollRight || undefined}
        >
          <div className={`${styles.topDoctorsGrid} ${isSingle ? styles.topDoctorsGridSingle : ""} ${isMulti ? styles.topDoctorsGridCarousel : ""}`}>
            {featuredDoctors.map((doc, idx) => (
              <div
                key={idx}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={`${styles.doctorBlendCard} ${isSingle ? styles.doctorBlendCardSingle : ""}`}
              >
                {/* Left: Image Container inside Card */}
                <Link
                  href={`/doctors/${doc.profileSlug || doc.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  className={styles.doctorImageBlendCol}
                  aria-label={`View profile of ${doc.name}`}
                >
                  <Image
                    src={doc.image}
                    alt={doc.name}
                    fill
                    sizes="(max-width: 640px) 260px, (max-width: 1024px) 340px, 420px"
                    className={styles.doctorBlendImg}
                    loading="eager"
                  />
                </Link>

                {/* Right: Text Col */}
                <div className={styles.doctorTextCol}>
                  <div className={styles.doctorTextTop}>
                    {doc.bio && (
                      <div className={styles.doctorCardBioWrapper}>
                        {doc.bio.split("\n\n").map((para, pIdx) => (
                          <p key={pIdx} className={styles.doctorCardBio}>
                            {para}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className={styles.identityText}>
                    <h2 className={styles.name} aria-label={doc.name}>
                      <span>{doc.name}</span>
                    </h2>
                    <div className={styles.identityMeta}>
                      <div className={styles.specialityGroup}>
                        <span className={styles.speciality}>{doc.speciality || doc.designation}</span>
                      </div>
                      {(() => {
                        const experience = doc.experience?.trim()
                          || (doc.profileSlug === "dr-devi-prasad-shetty" ? "40+ yrs" : "");
                        if (!experience) return null;

                        const years = experience.match(/\d+(?:\.\d+)?/)?.[0];
                        const label = years ? `${years}+ yrs` : experience;
                        const aria = years ? `${years}+ years experience` : `${experience} experience`;
                        return (
                          <span className={styles.experience} aria-label={aria}>
                            <span className={styles.metaSeparator} aria-hidden="true">·</span>
                            <strong>{label}</strong>
                          </span>
                        );
                      })()}
                    </div>
                    <Link
                      href={`/doctors/${doc.profileSlug || doc.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                      className={styles.profileLink}
                      aria-label={`View profile of ${doc.name}`}
                    >
                      View profile <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {isMulti && (
          <button
            type="button"
            className={`${styles.arrowBtn} ${styles.arrowBtnRight} ${styles.desktopOnly}`}
            onClick={() => scrollNext(featuredDoctors.length)}
            disabled={!canScrollRight}
            aria-label="Next featured doctors"
          >
            <ChevronRight size={22} strokeWidth={2} />
          </button>
        )}
      </div>

      {/* Responsive & Web Carousel Controls */}
      {featuredDoctors.length > 1 && (
        <div className={`${styles.featuredDoctorCarouselControls} ${isMulti ? styles.featuredDoctorCarouselControlsWeb : ""}`}>
          <div className={styles.doctorCarouselDots} role="tablist" aria-label="Featured doctors carousel pagination">
            {featuredDoctors.map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={activeIndex === idx}
                aria-label={`Featured Doctor ${idx + 1} of ${featuredDoctors.length}`}
                className={`${styles.doctorCarouselDot} ${activeIndex === idx ? styles.doctorActiveDot : ""}`}
                onClick={() => scrollTo(idx)}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
