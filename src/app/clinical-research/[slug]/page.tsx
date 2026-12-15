"use client";

import React, { use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import ListingHeroSection from "@/components/ui/ListingHeroSection";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import { CLINICAL_RESEARCH_PAGES, getClinicalResearchHref, getClinicalResearchPage } from "@/data/clinicalResearchData";
import styles from "../ClinicalResearch.module.css";

export default function ClinicalResearchDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { pageMotionStyle } = useLibraryHeroBlendShrink();
  const page = getClinicalResearchPage(slug);
  if (!page) notFound();

  return (
    <motion.div className={styles.page} data-nav-theme="light" style={pageMotionStyle}>
      <ListingHeroSection
        id={`clinical-research-${page.slug}`}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Clinical Research", href: "/clinical-research" },
          { label: page.title },
        ]}
        title={page.title}
        subtext={page.heroSubtext}
        backgroundImage={page.heroImage}
        mobileBackgroundImage={page.mobileHeroImage}
        imageAlt={page.heroImageAlt}
        rightFocal
        fullFoldBelowId="clinical-research-detail-body"
      />

      <div id="clinical-research-detail-body" className={styles.detailBody}>
        {page.sections.map((section) => (
          <section key={section.heading} className={styles.detailSection}>
            <h2 className={styles.detailHeading}>{section.heading}</h2>
            {section.body && <p className={styles.detailText}>{section.body}</p>}
            {section.people && (
              <ul className={styles.pointList}>
                {section.people.map((person) => (
                  <li key={person.name} className={`${styles.pointItem} ${styles.personItem}`}>
                    <span className={styles.personName}>{person.name}</span>
                    <span className={styles.personRole}>{person.role}</span>
                  </li>
                ))}
              </ul>
            )}
            {section.points && (
              <ul className={styles.pointList}>
                {section.points.map((point) => (
                  <li key={point} className={styles.pointItem}>{point}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <section className={`${styles.detailSection} ${styles.detailSectionFull}`}>
          <h2 className={styles.detailHeading}>Explore more</h2>
          <div className={styles.triageList}>
            {CLINICAL_RESEARCH_PAGES.filter((p) => p.slug !== page.slug).map((p) => (
              <Link key={p.slug} href={getClinicalResearchHref(p)} className={styles.triageItem} title={`Explore ${p.title}`}>
                <div className={styles.triageIndicator}>
                  <span className={styles.triageDot} />
                </div>
                <div className={styles.triageContent}>
                  <span className={styles.triageName}>{p.title}</span>
                  <span className={styles.triageDesc}>— {p.summary}</span>
                </div>
                <ArrowUpRight size={15} className={styles.triageArrow} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      </div>

      <BlogCtaBanner
        bg="white"
        noPaddingTop
        title="Looking for Expert Medical Care?"
        subtitle="Your health matters. That’s why we make finding and booking the right doctor easy."
        primaryBtn={{ href: "/book-an-appointment", text: "Find a Specialist" }}
        secondaryBtn={{ href: "tel:18003090309", text: "Call 1800 309 0309" }}
      />

      <ClinicalFloatingSideActions />
    </motion.div>
  );
}
