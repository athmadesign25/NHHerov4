"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ListingHeroSection from "@/components/speciality/presentation/ListingHeroSection";
import { useLibraryHeroBlendShrink } from "@/components/speciality/presentation/useHeroShrink";
import { CLINICAL_RESEARCH_HERO, CLINICAL_RESEARCH_PAGES, getClinicalResearchHref } from "@/data/clinicalResearchData";
import styles from "./ClinicalResearch.module.css";

export default function ClinicalResearchPage() {
  const { pageMotionStyle } = useLibraryHeroBlendShrink();

  return (
    <motion.div className={styles.page} data-nav-theme="light" style={pageMotionStyle}>
      <ListingHeroSection
        id="clinical-research"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Clinical Research" }]}
        title={CLINICAL_RESEARCH_HERO.title}
        subtext={CLINICAL_RESEARCH_HERO.subtext}
        backgroundImage={CLINICAL_RESEARCH_HERO.image}
        imageAlt="Clinical research at Narayana Health"
        imagePriority
        shrinkOnScroll
      />

      <section aria-label="Clinical research sections" className={styles.cardsGrid}>
        {CLINICAL_RESEARCH_PAGES.map((page, i) => (
          <motion.div
            key={page.slug}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: Math.min(i * 0.05, 0.25), duration: 0.35 }}
          >
            <Link
              href={getClinicalResearchHref(page)}
              className={styles.card}
              aria-label={page.title}
              id={`clinical-research-card-${page.slug}`}
            >
              <Image
                src={page.image}
                alt=""
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 960px) 50vw, 33vw"
                className={styles.cardImage}
              />
              <div className={styles.cardGradient} />
              <div className={styles.cardContent}>
                <h2 className={styles.cardTitle}>{page.title}</h2>
                <div className={styles.cardSubReveal}>
                  <div className={styles.cardSubInner}>
                    <p className={styles.cardSub}>{page.heroSubtext}</p>
                  </div>
                </div>
                <div className={styles.cardBottomSlot}>
                  <span className={styles.cardBtn}>Know more</span>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </section>

      <BlogCtaBanner
        bg="white"
        noPaddingTop
        eyebrow={null}
        title="Looking for Expert Medical Care?"
        subtitle="Your health matters. That’s why we make finding and booking the right doctor easy."
        primaryBtn={{ href: "/book-an-appointment", text: "Find a Specialist" }}
        secondaryBtn={{ href: "tel:18003090309", text: "Call 1800 309 0309" }}
      />
    </motion.div>
  );
}
