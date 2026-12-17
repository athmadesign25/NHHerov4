"use client";

import SectionLink from "@/components/ui/SectionLink";
import HorizontalMediaRail from "@/components/ui/HorizontalMediaRail";
import { useState } from "react";
import { BookOpen, CalendarDays, Camera, Headphones, Newspaper, Play, Radio } from "lucide-react";
import GalleryViewer from "@/app/news-media/GalleryViewer";
import MediaTile from "@/app/news-media/MediaTile";
import type { MediaStory } from "@/app/news-media/media";
import { storyFormat } from "@/app/news-media/storyFormat";
import MiniFilterChip from "@/components/ui/MiniFilterChip";
import FacilityHeading from "./FacilityHeading";
import styles from "@/app/news-media/NewsMedia.module.css";
import profile from "./FacilityProfile.module.css";

const formatIcons = { Blogs: BookOpen, Events: CalendarDays, Photos: Camera, Podcasts: Headphones, News: Newspaper, Videos: Play, Radio };

export default function FacilityMedia({ items }: { items: MediaStory[] }) {
  const [format, setFormat] = useState("All");
  const [open, setOpen] = useState<MediaStory | null>(null);
  if (!items.length) return null;

  const stories = [...items].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const formats = ["All", ...new Set(stories.map((story) => storyFormat(story).group))];
  const filtered = stories.filter((story) => format === "All" || storyFormat(story).group === format);

  return (
    <section
      id="media-gallery"
      aria-labelledby="facility-gallery-heading"
      className={`${profile.section} ${styles.archive}`}
    >
      <div className={profile.container}>
        <div id="media" className={profile.mediaHeader}>
          <FacilityHeading id="facility-gallery-heading" centered>Media gallery</FacilityHeading>
          <SectionLink href="/news-media">All Narayana news</SectionLink>
        </div>

        {formats.length > 2 && (
          <div className={`${styles.formats} ${profile.mediaFormats}`} role="group" aria-label="Filter gallery by format">
            {formats.map((label) => {
              const Icon = formatIcons[label as keyof typeof formatIcons];
              return (
                <MiniFilterChip
                  key={label}
                  label={label === "All" ? `All (${items.length})` : label}
                  icon={Icon && <Icon size={14} />}
                  selected={label === format}
                  onClick={() => setFormat(label)}
                />
              );
            })}
          </div>
        )}
      </div>

      <HorizontalMediaRail
        key={format}
        id="facility-media-rail"
        labelledBy="facility-gallery-heading"
        itemLabel="media stories"
        variant="edge"
        pagination
      >
        {filtered.map((story) => (
          <MediaTile
            key={story.videoId || story.href || story.title}
            story={story}
            sizes="(max-width: 768px) 82vw, 30vw"
            onOpen={() => setOpen(story)}
          />
        ))}
      </HorizontalMediaRail>

      {open && <GalleryViewer story={open} close={() => setOpen(null)} />}
    </section>
  );
}
