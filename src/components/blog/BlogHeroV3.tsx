"use client";

import HeroParameters from "@/components/ui/HeroParameters";
import React, { useRef } from "react";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import { motion } from "framer-motion";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import MoreFromOurBlogCarousel from "@/components/blog/MoreFromOurBlogCarousel";
import { ARTICLES_DIRECTORY_DATA } from "@/data/articlesDirectoryData";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import FullFoldLibraryBackdrop from "@/components/ui/FullFoldLibraryBackdrop";
import styles from "./BlogHeroV3.module.css";

const BLOG_HERO_STATS = [
  { value: "400+", label: "Clinical Guides" },
  { value: "40+", label: "Medical Specialities" },
  { value: "100%", label: "Doctor Reviewed" },
  { value: "24×7", label: "Health Advisory" },
];

export default function BlogHeroV3() {
  const featuredRef = useRef<HTMLDivElement>(null);
  const { heroMotionStyle, isFullFoldStage } = useLibraryHeroBlendShrink();

  const featuredArticles = React.useMemo(() => {
    const popular = ARTICLES_DIRECTORY_DATA.filter((a) => a.isPopular);
    const others = ARTICLES_DIRECTORY_DATA.filter((a) => !a.isPopular);
    return [...popular, ...others].slice(0, 8);
  }, []);

  const handleExploreMore = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById("featured-blogs") || document.getElementById("explore-categories");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div style={{ position: "relative" }}>
      <FullFoldLibraryBackdrop
        src="/images/clinical-library/nh-palette/warm/report.webp"
        alt="Medical editor reviewing health journal articles"
        heroId="articles-hero"
        belowHeroId="featured-blogs"
        heroGapDesktop={12}
        heroGapMobile={10}
        rightFocal
      />
      {/* ── SECTION 1: HERO BANNER (BLENDED DARK AT REST -> INSETS OVER WHITE ON SCROLL) ── */}
      <div style={{ position: "relative", overflowX: "clip" }}>
        <motion.section
          id="articles-hero"
          className={styles.heroSection}
          data-nav-theme="dark"
          style={heroMotionStyle}
        >
          <ClinicalHeroBackdrop src="/images/clinical-library/nh-palette/warm/report.webp" alt="" showMedia={!isFullFoldStage} />

        <div className={styles.heroInner}>
          <motion.div
            className={styles.heroLeftCol}
            initial={{ opacity: 0, scale: 0.97, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={styles.breadcrumbsWrapper}>
              <Breadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Blog" },
                ]}
                theme="dark"
              />
            </div>

            <h1 className={styles.heroTitle}>
              <TextSweepEffect
                words={["Health Blogs, Medical Guides & Clinical Insights"]}
                sweepMs={2400}
                delayMs={80}
                finalColor="var(--dyn-heading, #FFFFFF)"
              />
            </h1>

            <p className={styles.heroSubtitle}>
              Explore peer-reviewed medical articles, preventive health checklists, symptom explainers, and recovery stories authored by senior Narayana Health specialists.
            </p>

            <div className={styles.actionRow}>
              <a
                href="#featured-blogs"
                onClick={handleExploreMore}
                className={styles.exploreBtn}
              >
                <span>Explore More</span>
              </a>
            </div>

            <HeroParameters items={BLOG_HERO_STATS} />
          </motion.div>

        </div>
        </motion.section>
      </div>

      {/* ── SECTION 2: SEPARATE FEATURED & SUGGESTED BLOGS CAROUSEL (SMOOTH DARK -> WHITE TRANSITION) ── */}
      <div id="featured-blogs" ref={featuredRef} className={styles.featuredCarouselWrapper} data-nav-theme="light">
        <MoreFromOurBlogCarousel
          articles={featuredArticles}
          title="Featured & Suggested Blogs"
          subtitle="Doctor-curated guides, symptom breakthroughs, and preventive clinical insights"
          seamless
        />
      </div>
    </div>
  );
}
