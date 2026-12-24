import type { MediaStory } from "./media";

export function storyFormat(story: MediaStory) {
  if (story.videoId) return { group: "Videos", action: "Watch video" };
  if (story.kind === "Podcast") return { group: "Podcasts", action: "Listen to episode" };
  if (story.kind.toLowerCase().includes("radio")) return { group: "Radio", action: "Read story" };
  return { group: "News", action: "Read story" };
}
