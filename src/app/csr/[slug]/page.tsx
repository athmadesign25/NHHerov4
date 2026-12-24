"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  GraduationCap,
  Heart,
  MapPin,
  Radio,
  School,
  Smartphone,
  Stethoscope,
} from "lucide-react";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import DetailReadingHero from "@/components/ui/DetailReadingHero";
import DetailStickyBreadcrumb from "@/components/ui/DetailStickyBreadcrumb";
import LibraryPhotoCard from "@/components/ui/LibraryPhotoCard";
import PatientEnquiryModal from "@/components/ui/PatientEnquiryModal";
import { HEALTH_LIBRARY_SIBLING_PAGES } from "@/components/ui/StickyBreadcrumbBar";
import {
  CSR_PROGRAMS_DATA,
  getCsrActivitiesByProgram,
  getCsrProgramBySlug,
  type CsrProgramItem,
} from "@/data/csrData";
import { useHeroShrink } from "@/features/clinical-library/lib/useHeroShrink";
import { normalizeHeroMetricValue } from "@/lib/heroMetrics";
import styles from "./CsrCategoryListing.module.css";

interface PageProps {
  params: Promise<{ slug: string }>;
}

function renderPointIcon(name: string) {
  switch (name) {
    case "camps":
      return <Stethoscope size={20} aria-hidden="true" />;
    case "education":
      return <GraduationCap size={20} aria-hidden="true" />;
    case "school":
      return <School size={20} aria-hidden="true" />;
    case "radio":
      return <Radio size={20} aria-hidden="true" />;
    case "mobile":
      return <Smartphone size={20} aria-hidden="true" />;
    case "heart":
      return <Heart size={20} aria-hidden="true" />;
    case "partnership":
      return <Building2 size={20} aria-hidden="true" />;
    case "scholarship":
      return <GraduationCap size={20} aria-hidden="true" />;
    default:
      return <CheckCircle2 size={20} aria-hidden="true" />;
  }
}

export default function CsrCategoryListingPage({ params }: PageProps) {
  const { slug } = React.use(params);
  const program: CsrProgramItem = getCsrProgramBySlug(slug);
  const initiatives = getCsrActivitiesByProgram(program.id);
  const otherCategories = CSR_PROGRAMS_DATA.filter((item) => item.id !== program.id);
  const [isCsrDeskOpen, setIsCsrDeskOpen] = useState(false);

  const {
    containerRef: heroShrinkRef,
    wrapperStyle: heroWrapperStyle,
    heroMotionStyle,
    pageMotionStyle,
  } = useHeroShrink("detail");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const statsList = [
    ...(program.statBadge
      ? [
          {
            value: normalizeHeroMetricValue(
              program.statBadge.number,
              "count",
              program.statBadge.number,
            ),
            label: program.statBadge.label,
          },
        ]
      : []),
    ...program.modalContent.metrics.slice(0, 3).map((metric) => ({
      value: /%/.test(metric.value)
        ? normalizeHeroMetricValue(metric.value, "rate", metric.value)
        : normalizeHeroMetricValue(metric.value, "count", metric.value),
      label: metric.label,
    })),
  ];

  return (
    <motion.div className={styles.page} style={pageMotionStyle}>
      {/* ── CATEGORY HERO ── */}
      <div ref={heroShrinkRef} data-nav-theme="light" style={heroWrapperStyle}>
        <DetailReadingHero
          style={heroMotionStyle}
          image={program.image}
          imageAlt={program.imageAlt}
          parent={{ label: "CSR Overview", href: "/csr" }}
          title={program.title}
          introduction={program.description}
          primaryAction={{
            label: "Connect with CSR Desk",
            onClick: () => setIsCsrDeskOpen(true),
          }}
          metrics={statsList}
        />
      </div>

      <DetailStickyBreadcrumb
        currentTitle={program.shortTitle}
        parentLabel="CSR Overview"
        parentHref="/csr"
        untilId="csr-category-end"
        siblingPages={[
          {
            label: "CSR Overview",
            href: "/csr",
            description: "Narayana Health Foundation impact",
          },
          {
            label: "Community Radio Program",
            href: "/community-radioprogram",
            description: "Namma Naadi 90.4 FM broadcasts",
          },
          ...HEALTH_LIBRARY_SIBLING_PAGES,
        ]}
        motionKey={`csr-category-breadcrumb-${program.id}`}
      />

      <main className={styles.contentFlow} data-nav-theme="light">
        {/* ── SECTION 1: WHAT THIS CSR CATEGORY DOES ── */}
        <section
          id="what-we-do"
          className={styles.pointsSection}
          aria-labelledby="csr-category-points-heading"
        >
          <div className={styles.measure}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionHeaderCopy}>
                <h2 id="csr-category-points-heading" className={styles.sectionTitle}>
                  What this CSR focuses on
                </h2>
                <p className={styles.sectionLead}>{program.modalContent.lead}</p>
              </div>
            </div>

            <div className={styles.pointsGrid}>
              {program.points.map((point) => (
                <article key={point.title} className={styles.pointCard}>
                  <div className={styles.pointIconBox}>{renderPointIcon(point.iconName)}</div>
                  <h3 className={styles.pointTitle}>{point.title}</h3>
                  <p className={styles.pointBody}>{point.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── SECTION 2: 3-COLUMN LISTING OF CSR INITIATIVES IN THIS CATEGORY ── */}
        <section
          id="category-initiatives"
          className={styles.listingSection}
          aria-labelledby="csr-category-initiatives-heading"
        >
          <div className={styles.measure}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionHeaderCopy}>
                <h2 id="csr-category-initiatives-heading" className={styles.sectionTitle}>
                  {program.shortTitle} Initiatives
                </h2>
              </div>
            </div>

            <div className={styles.cardsGrid}>
              {initiatives.map((item) => (
                <LibraryPhotoCard
                  key={item.id}
                  placement="grid"
                  heading="h3"
                  title={item.title}
                  category={
                    <>
                      {item.category} · {item.displayDate}
                    </>
                  }
                  image={item.coverImage}
                  description={item.summary}
                  badge={
                    <span className={styles.photoBadge}>
                      <Camera size={12} aria-hidden="true" />
                      <span>{item.photos.length} photos</span>
                    </span>
                  }
                  metadata={
                    <>
                      <span className={styles.metaItem}>
                        <MapPin size={13} aria-hidden="true" />
                        {item.location}
                      </span>
                      <span className={styles.metaItem}>
                        <Calendar size={13} aria-hidden="true" />
                        {item.impactNote}
                      </span>
                    </>
                  }
                  primary={{
                    label: "Read more",
                    href: `/csr/activities/${item.id}`,
                  }}
                  showMobileMetadata
                />
              ))}
            </div>
          </div>
        </section>

        {/* ── SECTION 3: EXPLORE OTHER CSR CATEGORIES ── */}
        <section
          id="other-categories"
          className={styles.otherSection}
          aria-labelledby="other-csr-categories-heading"
        >
          <div className={styles.measure}>
            <div className={styles.sectionHeader}>
              <h2 id="other-csr-categories-heading" className={styles.sectionTitle}>
                Other CSR Focus Areas
              </h2>
            </div>

            <div className={styles.cardsGrid}>
              {otherCategories.map((other) => (
                <LibraryPhotoCard
                  key={other.id}
                  placement="grid"
                  heading="h3"
                  title={other.shortTitle}
                  category={other.eyebrow}
                  image={other.image}
                  imageAlt={other.imageAlt}
                  description={other.description}
                  metadata={
                    other.statBadge
                      ? `${other.statBadge.number} ${other.statBadge.label}`
                      : other.eyebrow
                  }
                  primary={{
                    label: "Know more",
                    href: `/csr/${other.id}`,
                  }}
                  showMobileMetadata
                />
              ))}
            </div>
          </div>
        </section>

        <div id="csr-category-end" aria-hidden="true" />
      </main>

      <BlogCtaBanner
        bg="white"
        title="Partner with Narayana Health Foundation"
        subtitle="Connect with our CSR desk to co-fund community health camps, school programmes, or paediatric care."
        primaryBtn={{ onClick: () => setIsCsrDeskOpen(true), text: "Connect with CSR Desk" }}
        secondaryBtn={{ href: "/csr", text: "Explore CSR Overview" }}
      />

      <PatientEnquiryModal
        isOpen={isCsrDeskOpen}
        onClose={() => setIsCsrDeskOpen(false)}
        contextTitle={`${program.shortTitle} — CSR Partnership`}
        variant="csr"
      />

      <ClinicalFloatingSideActions
        conditionTitle={program.shortTitle}
        pulseQuery={`Tell me more about Narayana Health's ${program.title} CSR initiatives.`}
      />
    </motion.div>
  );
}
