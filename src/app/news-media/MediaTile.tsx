import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Award, BookOpen, Camera, CalendarDays, HeartHandshake, Newspaper, Play, Headphones, Radio } from "lucide-react";
import type { MediaStory } from "./media";
import { storyFormat } from "./storyFormat";
import styles from "./NewsMedia.module.css";

const icons = { Photo: Camera, Award, Podcast: Headphones, "CSR · Community radio": Radio, Blog: BookOpen, "Health observance": CalendarDays, "Community event": HeartHandshake };
export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(value + "T00:00:00Z"));
}

type Props = { story: MediaStory; small?: boolean; sizes?: string; attribution?: string } & (
  { href: string; onOpen?: never } | { onOpen: () => void; href?: never }
);

export default function MediaTile({ story, href, onOpen, small = false, sizes, attribution }: Props) {
  const Icon = story.videoId ? Play : story.photos?.length ? Camera : icons[story.kind as keyof typeof icons] || Newspaper;
  const destination = href || (!story.videoId && !story.photos?.length ? story.href : undefined);
  const { action } = storyFormat(story);
  const contents = <>
    <Image src={story.image} alt="" fill sizes={sizes || (small ? "(max-width: 768px) 64vw, 25vw" : "(max-width: 768px) 92vw, 48vw")} />
    <span className={styles.tileShade} />
    <span className={styles.typeIcon}><Icon aria-hidden /></span>
    <span className={styles.tileCopy}>
      <span className={styles.eyebrow}>{story.kind}{story.date && <time dateTime={story.date}> · {formatDate(story.date)}</time>}</span>
      <strong>{story.title}</strong>
      {small ? <span className={styles.tileAction}>{action} <ArrowUpRight size={16} aria-hidden /></span>
        : <span className={styles.byline}>{attribution ? <span title={attribution}>{attribution}</span> : story.source}<ArrowUpRight aria-hidden /></span>}
    </span>
  </>;
  const props = { className: styles.tile, "data-small": small || undefined };
  return destination ? <Link {...props} href={destination}>{contents}</Link> :
    <button {...props} type="button" aria-label={`${action}: ${story.title}`} aria-haspopup="dialog" onClick={onOpen}>{contents}</button>;
}
