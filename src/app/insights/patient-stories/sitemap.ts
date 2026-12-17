import type { MetadataRoute } from "next";
import { patientStories } from "@/data/patientStories";
import { storyUrl } from "./catalogue";

export default function sitemap(): MetadataRoute.Sitemap {
  const published = patientStories.filter(story => story.status === "published" && !story.noindex);
  return [
    ...(published.length && patientStories.every(story => story.status === "published") ? [{ url: storyUrl }] : []),
    ...published.map(story => ({ url: story.canonical ?? `${storyUrl}/${story.slug}`, lastModified: story.updated ?? story.published })),
  ];
}
