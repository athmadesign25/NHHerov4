import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ABOUT_OVERVIEW_STORIES, getAboutOverviewStoryBySlug } from "@/data/aboutUsData";
import AboutOverviewDetail from "./AboutOverviewDetail";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return ABOUT_OVERVIEW_STORIES.map((story) => ({ slug: story.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const story = getAboutOverviewStoryBySlug(slug);
  if (!story) {
    return { title: "About Narayana Health" };
  }
  return {
    title: `${story.title} | About Narayana Health`,
    description: story.excerpt,
  };
}

export default async function AboutOverviewStoryPage({ params }: PageProps) {
  const { slug } = await params;
  const story = getAboutOverviewStoryBySlug(slug);
  if (!story) {
    notFound();
  }

  const relatedStories = ABOUT_OVERVIEW_STORIES.filter((item) => item.slug !== story.slug);

  return <AboutOverviewDetail story={story} relatedStories={relatedStories} />;
}
