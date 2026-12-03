import type { Metadata } from "next";
import BlogCtaBanner from "@/components/blog/BlogCtaBanner";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import { newsroom } from "./media";
import MediaHero from "./MediaHero";
import NewsGalleries from "./NewsGalleries";

export const metadata: Metadata = {
  title: "Media and News | Narayana Health",
  description: "Explore news, films, photography and community events from Narayana Health hospitals and clinics.",
};

// The editorial calendar and the seven-day window turn over at midnight in India.
export const dynamic = "force-dynamic";

export default function NewsMediaPage() {
  const { slides, ...galleries } = newsroom(new Date());
  return <>
    <MediaHero slides={slides}>
      <NewsGalleries {...galleries} />
    </MediaHero>
    <BlogCtaBanner eyebrow={null} />
    <ClinicalFloatingSideActions conditionTitle="Media and News" hideOnMobile />
  </>;
}
