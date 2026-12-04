import MoreFromOurBlogCarousel from "@/components/blog/MoreFromOurBlogCarousel";
import { formatDate } from "./MediaTile";
import type { MediaStory } from "./media";
import { storyFormat } from "./storyFormat";

interface Props {
  stories: (MediaStory & { href: string })[];
  dateRange: string;
  isArchive: boolean;
}

export default function FeaturedNewsCarousel({ stories, dateRange, isArchive }: Props) {
  return <MoreFromOurBlogCarousel seamless tone="dark" title="This week at Narayana"
    subtitle={isArchive ? `No updates for ${dateRange}. Showing the latest published stories.` : dateRange}
    stories={stories.map(story => ({
      href: story.href, title: story.title, category: story.kind, author: story.source,
      image: story.image, publishedDate: story.date && formatDate(story.date),
      description: story.summary, action: storyFormat(story).action,
    }))} />;
}
