"use client";

import CarouselPagination from "@/components/ui/CarouselPagination";
import edgeStyles from "./EdgeCarousel.module.css";
import RailScrollButton from "./RailScrollButton";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import SectionLink from "./SectionLink";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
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
  hideHeader?: boolean;
  heading?: ReactNode;
}

/** Shared Featured Doctors showcase matching Procedure Detail, Speciality, and Facility profiles. */
export default function FeaturedDoctorsSection({
  doctors,
  subtitle,
  showExperience = true,
  hideHeader = false,
  heading,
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
  const hasTopControls = heading != null;
  const showEdgeArrows = isMulti && !hasTopControls;
  const viewportClass = hasTopControls
    ? isMulti ? specialityStyles.edgeFadeWrap : ""
    : edgeStyles.viewport;
  const trackClass = hasTopControls ? "" : `${edgeStyles.track} ${styles.edgeTrack}`;

  const content = (
    <>
      {hasTopControls && (
        <header className={specialityStyles.featuredCarouselHeader} data-carousel-layout="top">
          <div>{heading}</div>
          {isMulti && (
            <div className={specialityStyles.featuredCarouselArrows}>
              <RailScrollButton direction="previous" placement="top" aria-label="Previous featured doctors"
                disabled={!canScrollLeft} onClick={scrollPrev} />
              <RailScrollButton direction="next" placement="top" aria-label="Next featured doctors"
                disabled={!canScrollRight} onClick={() => scrollNext(doctors.length)} />
            </div>
          )}
        </header>
      )}
      {!hideHeader && !hasTopControls && (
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
      )}

      <div className={`${specialityStyles.featuredDoctorsCarouselWrapper} ${viewportClass}`}
        data-carousel-layout={hasTopControls ? undefined : "edge"}>
        {showEdgeArrows && <RailScrollButton direction="previous" placement="edge" className={edgeStyles.arrow}
          onClick={scrollPrev} disabled={!canScrollLeft} aria-label="Previous featured doctors" />}

        <div
          className={`${specialityStyles.featuredDoctorsContainer} ${isSingle ? specialityStyles.featuredDoctorsContainerSingle : ""} ${isMulti ? `${specialityStyles.featuredDoctorsContainerCarousel} ${trackClass}` : ""}`}
          ref={trackRef}
          onScroll={handleScroll}
          data-lenis-prevent-horizontal={canScrollLeft || canScrollRight || undefined}
          data-fade-left={canScrollLeft ? "true" : "false"}
          data-fade-right={canScrollRight ? "true" : "false"}
        >
          <div className={`${specialityStyles.topDoctorsGrid} ${isSingle ? specialityStyles.topDoctorsGridSingle : ""} ${isMulti ? specialityStyles.topDoctorsGridCarousel : ""}`}>
            {doctors.map((doc, idx) => {
              const slug = doc.profileSlug || doc.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
              const rawExperience = showExperience
                ? doc.experience?.trim() || (doc.profileSlug === "dr-devi-prasad-shetty" ? "40+ yrs" : "")
                : "";
              const years = rawExperience.match(/\d+(?:\.\d+)?/)?.[0];
              const experienceLabel = years ? `${years}+ yrs` : rawExperience;
              const experienceAria = years ? `${years}+ years experience` : rawExperience ? `${rawExperience} experience` : undefined;
              const profileHref = `/doctors/${slug}`;
              return (
                <div
                  key={`${doc.name}-${idx}`}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className={`${specialityStyles.doctorBlendCard} ${isSingle ? specialityStyles.doctorBlendCardSingle : ""}`}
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
                      loading="eager"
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
                          <span className={specialityStyles.experience} aria-label={experienceAria}>
                            <span className={specialityStyles.metaSeparator} aria-hidden="true">·</span>
                            <strong>{experienceLabel}</strong>
                          </span>
                        )}
                      </div>
                      {hasTopControls ? (
                        <SectionLink href={profileHref} aria-label={`View profile of ${doc.name}`}>
                          View profile
                        </SectionLink>
                      ) : (
                        <Link
                          href={profileHref}
                          className={specialityStyles.profileLink}
                          aria-label={`View profile of ${doc.name}`}
                        >
                          View profile <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {showEdgeArrows && <RailScrollButton direction="next" placement="edge" className={edgeStyles.arrow}
          onClick={() => scrollNext(doctors.length)} disabled={!canScrollRight} aria-label="Next featured doctors" />}
      </div>

      {doctors.length > 1 && (
        <div className={`${specialityStyles.featuredDoctorCarouselControls} ${isMulti ? specialityStyles.featuredDoctorCarouselControlsWeb : ""}`}>
          <CarouselPagination count={doctors.length} activeIndex={activeIndex} onSelect={scrollTo} label="Featured doctor" />
        </div>
      )}
    </>
  );

  if (hideHeader) return content;

  return (
    <section className={styles.topDoctorsSection} id={id} aria-label={title}>
      {content}
    </section>
  );
}
