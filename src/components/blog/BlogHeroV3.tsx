"use client";

import { useMemo } from "react";
import ListingHeroSection from "@/components/ui/ListingHeroSection";
import controls from "@/components/ui/ListingControls.module.css";
import styles from "./BlogHeroV3.module.css";
import carouselStyles from "./MoreFromOurBlogCarousel.module.css";
import MoreFromOurBlogCarousel from "./MoreFromOurBlogCarousel";
import { ARTICLES_DIRECTORY_DATA } from "@/data/articlesDirectoryData";

const BLOG_HERO_STATS = [
  { value: "400+", label: "Clinical Guides" },
  { value: "40+", label: "Medical Specialities" },
  { value: "100%", label: "Doctor Reviewed" },
  { value: "24×7", label: "Health Advisory" },
];

export default function BlogHeroV3() {
  const featuredArticles = useMemo(() => {
    const popular = ARTICLES_DIRECTORY_DATA.filter((a) => a.isPopular);
    const others = ARTICLES_DIRECTORY_DATA.filter((a) => !a.isPopular);
    return [...popular, ...others].slice(0, 8);
  }, []);

  return (
    <>
      <ListingHeroSection
        id="articles-hero"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]}
        title="Health Blogs, Medical Guides & Clinical Insights"
        subtext="Explore peer-reviewed medical articles, preventive health checklists, symptom explainers, and recovery stories authored by senior Narayana Health specialists."
        parameters={BLOG_HERO_STATS}
        rightFocal
        backgroundImage="/images/listings/heroes/blog-hero-16x9.webp"
        mobileBackgroundImage="/images/listings/phone/blog-phone-9x16.webp"
        imageAlt="A woman reads on her tablet with a cup of tea beside her."
        fullFoldBelowId="featured-blogs"
      />
      <div
        id="featured-blogs"
        className={`${styles.featuredCarouselWrapper} ${carouselStyles.editorialFeatured} ${controls.sectionTarget}`}
        data-nav-theme="light"
      >
        <MoreFromOurBlogCarousel
          articles={featuredArticles}
          title="Featured & Suggested Blogs"
          subtitle="Doctor-curated guides, symptom breakthroughs, and preventive clinical insights"
          seamless
        />
      </div>
    </>
  );
}
