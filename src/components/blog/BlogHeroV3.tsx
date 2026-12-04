"use client";

import { useMemo } from "react";
import EditorialListingHero from "./EditorialListingHero";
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
    <EditorialListingHero
      heroId="articles-hero"
      featuredId="featured-blogs"
      image="/images/clinical-library/nh-palette/warm/report.webp"
      imageAlt="Medical editor reviewing health journal articles"
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]}
      title="Health Blogs, Medical Guides & Clinical Insights"
      subtitle="Explore peer-reviewed medical articles, preventive health checklists, symptom explainers, and recovery stories authored by senior Narayana Health specialists."
      stats={BLOG_HERO_STATS}
    >
      <MoreFromOurBlogCarousel
        articles={featuredArticles}
        title="Featured & Suggested Blogs"
        subtitle="Doctor-curated guides, symptom breakthroughs, and preventive clinical insights"
        seamless
      />
    </EditorialListingHero>
  );
}
