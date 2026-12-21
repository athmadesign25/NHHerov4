import Link from "next/link";
import Image from "next/image";
import LibraryPhotoCard from "@/components/ui/LibraryPhotoCard";
import { Award, BookOpen, Camera, CalendarDays, HeartHandshake, Newspaper, Play, Headphones, Radio } from "lucide-react";
import type { MediaStory } from "./media";
import { storyFormat } from "./storyFormat";
import { hasStoryPage, storyPath } from "./storySlug";
import styles from "./NewsMedia.module.css";

const icons = { Photo: Camera, Award, Podcast: Headphones, "CSR · Community radio": Radio, Blog: BookOpen, "Health observance": CalendarDays, "Community event": HeartHandshake };
const tagColors: Record<string, string> = {
  Award: "var(--amber-500)",
  Blog: "var(--teal-600)",
  "Community event": "var(--green-500)",
  "Community health": "var(--emerald-500)",
  "Community radio": "var(--violet-400)",
  "CSR · Community radio": "var(--violet-600)",
  "Health observance": "var(--red-400)",
  News: "var(--blue-brand)",
  "Patient story": "var(--pink-500)",
  Photo: "var(--sky-400)",
  Podcast: "var(--red-600)",
  "Press coverage": "var(--cyan-bright)",
  "Press release": "var(--sky-600)",
  Video: "var(--blue-vivid)",
};
export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(value + "T00:00:00Z"));
}

type Props = { story: MediaStory; small?: boolean; sizes?: string; attribution?: string } & (
  { href: string; onOpen?: never } | { onOpen: () => void; href?: never }
);

export default function MediaTile({ story, href, onOpen, small = false, sizes, attribution }: Props) {
  // Stories that live off-site open on their own page first, with a button to the original.
  const storyHref = !story.videoId && !story.photos?.length ? (hasStoryPage(story) ? storyPath(story) : story.href) : undefined;
  const destination = href ?? storyHref;
  const { action } = storyFormat(story);
  const category = <>{story.kind}{story.date && <time dateTime={story.date}> · {formatDate(story.date)}</time>}</>;
  if (!small) {
    const primary = href !== undefined ? { label: action, href }
      : storyHref ? { label: action, href: storyHref }
      : { label: action, onActivate: onOpen, opensDialog: true };
    return (
      <LibraryPhotoCard
        title={story.title}
        category={category}
        image={story.image}
        sizes={sizes}
        description={story.summary}
        badge={story.kind}
        badgeColor={tagColors[story.kind] ?? "var(--slate-500)"}
        metadata={attribution || story.source}
        primary={primary}
      />
    );
  }

  const Icon = story.videoId ? Play : story.photos?.length ? Camera : icons[story.kind as keyof typeof icons] || Newspaper;
  const contents = <>
    <Image src={story.image} alt="" fill sizes={sizes || "(max-width: 768px) 64vw, 25vw"} />
    <span className={styles.tileShade} />
    <span className={styles.typeIcon}><Icon aria-hidden /></span>
    <span className={styles.tileCopy}>
      <span className={styles.eyebrow}>{category}</span>
      <strong>{story.title}</strong>
      <span className={styles.tileAction}>{action}</span>
    </span>
  </>;
  const props = { className: styles.tile, "data-small": small || undefined };
  return destination ? <Link {...props} href={destination}>{contents}</Link> :
    <button {...props} type="button" aria-label={`${action}: ${story.title}`} aria-haspopup="dialog" onClick={onOpen}>{contents}</button>;
}
