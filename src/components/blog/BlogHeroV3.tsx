"use client";

import React, { useRef } from "react";
import ListingHeroSection from "@/components/ui/ListingHeroSection";
import MoreFromOurBlogCarousel from "@/components/blog/MoreFromOurBlogCarousel";
import { ARTICLES_DIRECTORY_DATA } from "@/data/articlesDirectoryData";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import styles from "./BlogHeroV3.module.css";

export default function BlogHeroV3() {
  const featuredRef = useRef<HTMLDivElement>(null);
  const { progress } = useLibraryHeroBlendShrink();

  const featuredArticles = React.useMemo(() => {
    const popular = ARTICLES_DIRECTORY_DATA.filter((a) => a.isPopular);
    const others = ARTICLES_DIRECTORY_DATA.filter((a) => !a.isPopular);
    return [...popular, ...others].slice(0, 8);
  }, []);

  return (
    <div>
      {/* ── SECTION 1: CONFIGURABLE LISTING HERO SECTION (MATCHING SPECIALTY & COE LISTING) ── */}
      <ListingHeroSection
        id="articles-hero"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Health Blog & Articles" },
        ]}
        title="Health Blog & Articles"
        subtext="Explore peer-reviewed medical articles, preventive health checklists, symptom explainers, and recovery stories authored by senior Narayana Health specialists."
        stats={[
          {
            value: "1,200+",
            label: "Clinical articles,\nreviewed by senior specialists.",
          },
          {
            value: "50+",
            label: "Medical specialities,\ncovered with in-depth guides.",
          },
          {
            value: "4,000+",
            label: "Doctor contributors,\nsharing frontline healthcare expertise.",
          },
          {
            value: "5M+",
            label: "Patients informed,\nempowered with credible medical knowledge.",
          },
        ]}
        backgroundImage="/doctor_patient.png"
        imageAlt="Doctor examining patient with stethoscope"
      />

      {/* ── SECTION 2: SEPARATE FEATURED & SUGGESTED BLOGS CAROUSEL (SMOOTH DARK -> WHITE TRANSITION) ── */}
      <div id="featured-blogs" ref={featuredRef} className={styles.featuredCarouselWrapper} data-nav-theme="light">
        <MoreFromOurBlogCarousel
          articles={featuredArticles}
          scrollYProgress={progress}
          seamless
          hideHeader
        />
      </div>
    </div>
  );
}
