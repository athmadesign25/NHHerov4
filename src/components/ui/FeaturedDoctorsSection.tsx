"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { ease } from "@/lib/motion";
import { useFeaturedDoctorsCarousel } from "@/lib/useFeaturedDoctorsCarousel";
import specialityStyles from "@/components/speciality/SpecialityDesign2.module.css";
import styles from "./FeaturedDoctorsSection.module.css";

export interface FeaturedDoctorCardItem {
  name: string;
  speciality?: string;
  designation?: string;
  experience?: string;
  hospital?: string;
  image: string;
  bio?: string;
  profileSlug?: string;
}

interface FeaturedDoctorsSectionProps {
  doctors: readonly FeaturedDoctorCardItem[];
  subtitle?: string;
  dependencyKey: string;
  id?: string;
  title?: string;
  titleColor?: string;
}

/** Shared Featured Doctors showcase matching Procedure Detail page cards and Health Blog carousel rhythm. */
export default function FeaturedDoctorsSection({
  doctors,
  subtitle,
  dependencyKey,
  id = "featured-doctors",
  title = "Featured Doctors",
  titleColor = "var(--v2-heading, var(--color-text))",
}: FeaturedDoctorsSectionProps) {
  const {
    activeIndex,
    canScrollLeft,
    canScrollRight,
    trackRef,
    cardRefs,
    handleScroll,
    scrollTo,
    scrollPrev,
    scrollNext,
  } = useFeaturedDoctorsCarousel(dependencyKey);

  if (!doctors.length) return null;

  const isSingle = doctors.length === 1;
  const isMulti = doctors.length > 2;

  return (
    <section className={styles.topDoctorsSection} id={id} aria-label={title}>
      <div className={styles.topDoctorsHeader}>
        <h2 className={styles.topDoctorsTitle}>
          <TextSweepEffect
            words={[title]}
            sweepMs={1500}
            sweepColor="#034EA2"
            sweepHighlightColor="#ED1C24"
            finalColor={titleColor}
          />
        </h2>
        {subtitle && (
          <motion.p
            className={styles.topDoctorsSubtitle}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            {subtitle}
          </motion.p>
        )}
      </div>

      <div className={specialityStyles.featuredDoctorsCarouselWrapper}>
        {isMulti && (
          <>
            <div
              className={`${styles.featuredEdgeFadeLeft} ${canScrollLeft ? styles.featuredEdgeFadeVisible : ""}`}
              aria-hidden="true"
            />
            <button
              type="button"
              className={`${specialityStyles.arrowBtn} ${styles.trackArrowLeft} ${specialityStyles.desktopOnly}`}
              onClick={scrollPrev}
              disabled={!canScrollLeft && activeIndex === 0}
              aria-label="Previous featured doctors"
            >
              <ChevronLeft size={22} strokeWidth={2} />
            </button>
          </>
        )}

        <div
          className={`${specialityStyles.featuredDoctorsContainer} ${styles.doctorsTrack} ${isSingle ? specialityStyles.featuredDoctorsContainerSingle : ""} ${isMulti ? specialityStyles.featuredDoctorsContainerCarousel : ""}`}
          ref={trackRef}
          onScroll={handleScroll}
          data-fade-left={canScrollLeft ? "true" : "false"}
          data-fade-right={canScrollRight ? "true" : "false"}
        >
          <div className={`${specialityStyles.topDoctorsGrid} ${styles.doctorsTrackRow} ${isSingle ? specialityStyles.topDoctorsGridSingle : ""} ${isMulti ? `${specialityStyles.topDoctorsGridCarousel} ${styles.doctorsGridRow}` : ""}`}>
            {doctors.map((doc, idx) => {
              const slug = doc.profileSlug || doc.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
              const profileHref = `/doctors/${slug}`;
              return (
                <motion.div
                  key={`${doc.name}-${idx}`}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className={`${specialityStyles.doctorBlendCard} ${styles.doctorCard} ${isSingle ? specialityStyles.doctorBlendCardSingle : ""}`}
                  initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                  whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{
                    duration: 0.6,
                    delay: 0.1 * Math.min(idx, 5),
                    ease: ease.spring,
                  }}
                >
                  <Link
                    href={profileHref}
                    className={`${specialityStyles.doctorImageBlendCol} ${isMulti ? styles.doctorPhotoCol : ""}`}
                    aria-label={`View profile of ${doc.name}`}
                  >
                    <Image
                      src={doc.image}
                      alt={doc.name}
                      fill
                      sizes="(max-width: 640px) 260px, (max-width: 1024px) 340px, 420px"
                      className={specialityStyles.doctorBlendImg}
                    />
                  </Link>

                  <div className={`${specialityStyles.doctorTextCol} ${styles.doctorCardBody}`}>
                    <div className={`${specialityStyles.doctorTextTop} ${styles.doctorBioTop}`}>
                      {doc.bio && (
                        <div className={`${specialityStyles.doctorCardBioWrapper} ${styles.doctorBioStack}`}>
                          {doc.bio.split("\n\n").map((para, pIdx) => (
                            <p key={pIdx} className={`${specialityStyles.doctorCardBio} ${styles.doctorBioParagraph}`}>
                              {para}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className={`${specialityStyles.identityText} ${styles.doctorIdentity}`}>
                      <h3 className={`${specialityStyles.name} ${styles.doctorName}`} aria-label={doc.name}>
                        <span>{doc.name}</span>
                      </h3>
                      <div className={specialityStyles.identityMeta}>
                        <div className={specialityStyles.specialityGroup}>
                          <span className={`${specialityStyles.speciality} ${styles.doctorSpeciality}`}>
                            {doc.speciality || doc.designation}
                          </span>
                        </div>
                      </div>
                      <Link
                        href={profileHref}
                        className={`${specialityStyles.profileLink} ${styles.doctorProfileLink}`}
                        aria-label={`View profile of ${doc.name}`}
                      >
                        View profile
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {isMulti && (
          <>
            <div
              className={`${styles.featuredEdgeFadeRight} ${canScrollRight ? styles.featuredEdgeFadeVisible : ""}`}
              aria-hidden="true"
            />
            <button
              type="button"
              className={`${specialityStyles.arrowBtn} ${styles.trackArrowRight} ${specialityStyles.desktopOnly}`}
              onClick={() => scrollNext(doctors.length)}
              disabled={!canScrollRight}
              aria-label="Next featured doctors"
            >
              <ChevronRight size={22} strokeWidth={2} />
            </button>
          </>
        )}
      </div>

      {doctors.length > 1 && (
        <div className={`${specialityStyles.featuredDoctorCarouselControls} ${isMulti ? specialityStyles.featuredDoctorCarouselControlsWeb : ""} ${styles.dotsControls}`}>
          <div className={specialityStyles.doctorCarouselDots} role="tablist" aria-label="Featured doctors carousel pagination">
            {doctors.map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={activeIndex === idx}
                aria-label={`Featured Doctor ${idx + 1} of ${doctors.length}`}
                className={`${specialityStyles.doctorCarouselDot} ${activeIndex === idx ? specialityStyles.doctorActiveDot : ""}`}
                onClick={() => scrollTo(idx)}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
