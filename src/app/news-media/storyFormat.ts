import type { MediaStory } from "./media";

export function storyFormat(story: MediaStory) {
  if (story.videoId) return { group: "Videos", action: "Watch video" };
  if (story.photos?.length || story.kind === "Photo") return { group: "Photos", action: "View photos" };
  if (story.kind === "Podcast") return { group: "Podcasts", action: "Listen to episode" };
  if (story.kind.toLowerCase().includes("radio")) return { group: "Radio", action: "Explore radio programme" };
  if (story.kind === "Community event") return { group: "Events", action: "View event" };
  if (story.kind === "Blog") return { group: "Blogs", action: "Read blog" };
  return { group: "News", action: "Read story" };
}
