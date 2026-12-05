"use client";

import controls from "@/components/ui/ListingControls.module.css";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, Camera, Headphones, Newspaper, Play, Radio } from "lucide-react";
import GalleryViewer from "@/app/news-media/GalleryViewer";
import MediaTile from "@/app/news-media/MediaTile";
import type { MediaStory } from "@/app/news-media/media";
import { storyFormat } from "@/app/news-media/storyFormat";
import MiniFilterChip from "@/components/ui/MiniFilterChip";
import FacilityHeading from "./FacilityHeading";
import styles from "@/app/news-media/NewsMedia.module.css";
import profile from "./FacilityProfile.module.css";

const formatIcons = { Blogs: BookOpen, Events: CalendarDays, Photos: Camera, Podcasts: Headphones, News: Newspaper, Videos: Play, Radio };
const pageSize = 7;
export default function FacilityMedia({ items }: { items: MediaStory[] }) {
  const [format, setFormat] = useState("All");
  const [limit, setLimit] = useState(pageSize);
  const [open, setOpen] = useState<MediaStory | null>(null);
  if (!items.length) return null;
  const stories = [...items].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const formats = ["All", ...new Set(stories.map(story => storyFormat(story).group))];
  const filtered = stories.filter(story => format === "All" || storyFormat(story).group === format);
  return <section id="media-gallery" aria-labelledby="facility-gallery-heading" className={`${profile.container} ${profile.section} ${styles.archive}`}>
    <div id="media" className={profile.mediaHeader}>
      <FacilityHeading id="facility-gallery-heading" centered>Media gallery</FacilityHeading>
      <Link href="/news-media" className={controls.link}>All Narayana news <ArrowRight size={16} /></Link>
    </div>
    {formats.length > 2 && (
      <div className={`${styles.formats} ${profile.mediaFormats}`} role="group" aria-label="Filter gallery by format">
        {formats.map(label => {
          const Icon = formatIcons[label as keyof typeof formatIcons];
          return <MiniFilterChip key={label} label={label === "All" ? `All (${items.length})` : label}
            icon={Icon && <Icon size={14} />} selected={label === format} onClick={() => {
              setFormat(label);
              setLimit(pageSize);
            }} />;
        })}
      </div>
    )}
    <div id="latest" className={styles.archiveGrid} data-count={Math.min(filtered.length, 3)}>
      {filtered.slice(0,limit).map((story, index) => <div key={story.href} className={styles.archiveItem}>
        {index === 0 && story.date && <span className={styles.latestLabel}>Latest</span>}
        <MediaTile story={story}
          sizes={index === 0 ? "(max-width: 1024px) 92vw, 60vw" : "(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 30vw"}
          onOpen={() => setOpen(story)} />
      </div>)}
    </div>
    {filtered.length > limit && <button className={controls.more} onClick={() => setLimit(limit + pageSize)}>Show more {format === "All" ? "stories" : format.toLowerCase()}</button>}
    {open && <GalleryViewer story={open} close={() => setOpen(null)} />}
  </section>;
}
