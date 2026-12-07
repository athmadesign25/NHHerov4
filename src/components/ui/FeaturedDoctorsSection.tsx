"use client";

import CarouselPagination from "@/components/ui/CarouselPagination";
import edgeStyles from "./EdgeCarousel.module.css";
import RailScrollButton from "./RailScrollButton";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { ease } from "@/lib/motion";
import { useCarouselPeekHint } from "@/lib/useCarouselPeekHint";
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
  showExperience?: boolean;
}

/** Shared Featured Doctors showcase matching Procedure Detail page cards and Health Blog carousel rhythm. */
export default function FeaturedDoctorsSection({
  doctors,
  subtitle,
  showExperience = false,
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

  useCarouselPeekHint(trackRef, dependencyKey);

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

      <div className={`${specialityStyles.featuredDoctorsCarouselWrapper} ${edgeStyles.viewport}`} data-carousel-layout="edge">
        {isMulti && <RailScrollButton direction="previous" placement="edge" className={edgeStyles.arrow}
          onClick={scrollPrev} disabled={!canScrollLeft} aria-label="Previous featured doctors" />}

        <div
          className={`${specialityStyles.featuredDoctorsContainer} ${isSingle ? specialityStyles.featuredDoctorsContainerSingle : ""} ${isMulti ? `${specialityStyles.featuredDoctorsContainerCarousel} ${edgeStyles.track} ${styles.edgeTrack}` : ""}`}
          ref={trackRef}
          onScroll={handleScroll}
          data-fade-left={canScrollLeft ? "true" : "false"}
          data-fade-right={canScrollRight ? "true" : "false"}
        >
          <div className={`${specialityStyles.topDoctorsGrid} ${isSingle ? specialityStyles.topDoctorsGridSingle : ""} ${isMulti ? specialityStyles.topDoctorsGridCarousel : ""}`}>
            {doctors.map((doc, idx) => {
              const slug = doc.profileSlug || doc.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
              const experience = showExperience ? doc.experience?.trim() : undefined;
              const experienceLabel = experience && /^\d+(?:\.\d+)?\+?$/.test(experience)
                ? `${experience} ${experience === "1" ? "year" : "years"}`
                : experience;
              const profileHref = `/doctors/${slug}`;
              return (
                <motion.div
                  key={`${doc.name}-${idx}`}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className={`${specialityStyles.doctorBlendCard} ${isSingle ? specialityStyles.doctorBlendCardSingle : ""}`}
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
                    className={specialityStyles.doctorImageBlendCol}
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

                  <div className={specialityStyles.doctorTextCol}>
                    <div className={specialityStyles.doctorTextTop}>
                      {doc.bio && (
                        <div className={specialityStyles.doctorCardBioWrapper}>
                          {doc.bio.split("\n\n").map((para, pIdx) => (
                            <p key={pIdx} className={specialityStyles.doctorCardBio}>
                              {para}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className={specialityStyles.identityText}>
                      <h3 className={specialityStyles.name} aria-label={doc.name}>
                        <span>{doc.name}</span>
                      </h3>
                      <div className={specialityStyles.identityMeta}>
                        <div className={specialityStyles.specialityGroup}>
                          <span className={specialityStyles.speciality}>
                            {doc.speciality || doc.designation}
                          </span>
                        </div>
                        {experienceLabel && (
                          <span className={specialityStyles.experience}>
                            <span className={specialityStyles.metaSeparator} aria-hidden="true">·</span>
                            <strong>{experienceLabel}</strong>
                          </span>
                        )}
                      </div>
                      <Link
                        href={profileHref}
                        className={specialityStyles.profileLink}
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

        {isMulti && <RailScrollButton direction="next" placement="edge" className={edgeStyles.arrow}
          onClick={() => scrollNext(doctors.length)} disabled={!canScrollRight} aria-label="Next featured doctors" />}
      </div>

      {doctors.length > 1 && (
        <div className={`${specialityStyles.featuredDoctorCarouselControls} ${isMulti ? specialityStyles.featuredDoctorCarouselControlsWeb : ""}`}>
          <CarouselPagination count={doctors.length} activeIndex={activeIndex} onSelect={scrollTo} label="Featured doctor" />
        </div>
      )}
    </section>
  );
}
