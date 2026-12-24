import type { Metadata } from "next";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { newsroom, type MediaStory } from "./media";
import MediaHero from "./MediaHero";
import NewsGalleries from "./NewsGalleries";
import FeaturedNewsCarousel from "./FeaturedNewsCarousel";
import PressKitSection from "./PressKitSection";

export const metadata: Metadata = {
  title: "Media and News | Narayana Health",
  description: "Explore news, films, photography and community events from Narayana Health hospitals and clinics.",
};

// The editorial calendar and the seven-day window turn over at midnight in India.
export const dynamic = "force-dynamic";

export default function NewsMediaPage() {
  const { slides, week, recent, library, galleries } = newsroom(new Date());
  const heroLeadHref = slides[0]?.href;
  const pool = (week.length ? week : recent).filter(
    (story): story is MediaStory & { href: string } =>
      Boolean(story.href) && story.href !== heroLeadHref,
  );
  const stories = pool.length ? pool : recent.filter((story): story is MediaStory & { href: string } => Boolean(story.href));
  return <>
    <NewsGalleries
      library={library}
      galleries={galleries}
      hero={
        <MediaHero slides={slides}>
          <FeaturedNewsCarousel stories={stories} />
        </MediaHero>
      }
    />
    <PressKitSection />
    <BlogCtaBanner />
    <ClinicalFloatingSideActions conditionTitle="Media and News" />
  </>;
}
