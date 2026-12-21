import type { MediaStory } from "./media";
import editorialCovers from "./editorialCovers.json";

const COVER_SLUGS = editorialCovers as Record<string, string>;

const INTERNAL_KEEP_PREFIXES = ["/csr", "/specialities", "/procedures", "/diseases", "/symptoms", "/diagnostics", "/hospitals-clinics", "/doctors", "/about-us"];

export function slugifyNewsTitle(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Resolves a deterministic slug for any newsroom, facility, or external story URL.
 * Prefers the canonical slug for existing `/news-media/` URLs, otherwise checks
 * `editorialCovers.json`, and falls back to the title slug.
 */
export function resolveNewsSlug(href: string | undefined, title: string): string {
  if (href) {
    const clean = href.split("#")[0].split("?")[0].replace(/\/+$/, "");
    const newsPrefix = "/news-media/";
    const newsIdx = clean.indexOf(newsPrefix);
    if (newsIdx !== -1) {
      const candidate = clean.slice(newsIdx + newsPrefix.length);
      if (candidate) return candidate;
    }

    const mapped = COVER_SLUGS[href];
    if (mapped) return mapped;

    const blogPrefix = "/blog/";
    const blogIdx = clean.indexOf(blogPrefix);
    if (blogIdx !== -1) {
      const candidate = clean.slice(blogIdx + blogPrefix.length);
      if (candidate) return candidate;
    }
  }
  return slugifyNewsTitle(title);
}

/** Returns true when `href` already targets a dedicated non-newsroom internal Next.js route. */
export function isDedicatedAppRoute(href?: string): boolean {
  if (!href || !href.startsWith("/")) return false;
  return INTERNAL_KEEP_PREFIXES.some((prefix) => href === prefix || href.startsWith(`${prefix}/`));
}

/** External stories share the canonical article reader used by the newsroom. */
export function hasStoryPage(story: MediaStory): story is MediaStory & { href: string } {
  return Boolean(story.href && /^https?:\/\//i.test(story.href) && !story.videoId && !story.photos?.length);
}

export function storySlug(story: MediaStory): string {
  return story.slug || resolveNewsSlug(story.href, story.title);
}

export const storyPath = (story: MediaStory) => `/news-media/${storySlug(story)}`;
