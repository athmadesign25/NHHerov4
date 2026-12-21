"use client";

import MoreFromOurBlogCarousel, { type FeaturedStory } from "@/components/blog/MoreFromOurBlogCarousel";
import EmergencyNewsletterCard from "../EmergencyNewsletterCard";

export interface NewsletterCard { slug: string; title: string; image: string }

export default function MoreFromOurNewsletters({ editions }: { editions: NewsletterCard[] }) {
  const stories: FeaturedStory[] = editions.map(edition => ({
    href: `/emergency/newsletters/${edition.slug}`, title: edition.title, image: edition.image,
    category: "Emergency Newsletter", author: "", action: "Read more",
  }));
  return <MoreFromOurBlogCarousel title="More from Our Newsletters" stories={stories} layout="contained"
    renderCard={story => <EmergencyNewsletterCard title={story.title} href={story.href} image={story.image}
      sizes="(max-width: 640px) 82vw, (max-width: 1100px) 340px, 380px" />} />;
}
