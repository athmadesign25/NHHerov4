import type { MediaStory } from "./media";

/** A story that leaves the site (a news article, press coverage, a PDF) opens on its own page first. */
export function hasStoryPage(story: MediaStory): story is MediaStory & { href: string } {
  return Boolean(story.href && /^https?:\/\//i.test(story.href) && !story.videoId && !story.photos?.length);
}

function hash(value: string) {
  let h = 5381;
  for (let i = 0; i < value.length; i++) h = ((h << 5) + h + value.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** Stable URL slug: readable title plus a short hash of the story's link, so equal titles stay unique. */
export function storySlug(story: MediaStory) {
  const title = story.title.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70).replace(/-+$/, "");
  return `${title || "story"}-${hash(story.href ?? story.source + story.title)}`;
}

export const storyPath = (story: MediaStory) => `/news-media/${storySlug(story)}`;
