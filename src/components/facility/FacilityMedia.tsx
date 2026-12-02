"use client";

import { useRef, useState } from "react";
import HorizontalMediaRail from "@/components/ui/HorizontalMediaRail";
import FacilityMediaShowcase from "./FacilityMediaShowcase";
import { X } from "lucide-react";
import BlogArticleCard from "@/features/hospital-directory/components/blog/BlogArticleCard";
import FacilityHeading from "./FacilityHeading";
import type { FacilityPublication } from "./profileTypes";
import styles from "./FacilityMedia.module.css";
import profileStyles from "./FacilityProfile.module.css";

type Publication = FacilityPublication & { videoId: string | null };
const dates = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
function dateLabel(date: string) { return date.length === 10 ? dates.format(new Date(date)) : date; }

export default function FacilityMedia({ items, kind }: { items: Publication[]; kind: string }) {
  const player = useRef<HTMLDialogElement>(null);
  const [video, setVideo] = useState<Publication | null>(null);
  const [lead, ...others] = items;
  const supporting: Publication[] = [];
  // Give a written piece and a different format a place beside the lead when available.
  for (const item of [...others.filter(item => !item.videoId), ...others]) {
    if (supporting.length === 2) break;
    if (item.kind !== lead.kind && !supporting.some(story => story.kind === item.kind)) supporting.push(item);
  }
  for (const item of others) {
    if (supporting.length === 2) break;
    if (!supporting.includes(item)) supporting.push(item);
  }
  const latest = others.filter(item => !supporting.includes(item)).sort((a, b) => b.date.localeCompare(a.date));

  function play(item: Publication) {
    setVideo(item);
    player.current?.showModal();
  }
  function card(item: Publication, landscape = false, spotlight = false) {
    return <BlogArticleCard key={item.href} className={styles.card} external={!item.href.startsWith("/")} showArrow={false}
      title={item.title} href={item.href} image={item.image} category={item.kind} date={dateLabel(item.date)}
      mediaType={item.videoId ? "video" : "article"} landscape={landscape} spotlight={spotlight}
      sizes={landscape ? "(max-width: 768px) 92vw, 62vw" : "(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 31vw"}
      onPlay={item.videoId ? () => play(item) : undefined} />;
  }

  return <div className={profileStyles.faqPadded}>
    <section id="media" className={profileStyles.section}>
      <FacilityHeading centered description={`Videos, articles and updates from the ${kind}.`}>News &amp; media</FacilityHeading>
      <FacilityMediaShowcase playerOpen={Boolean(video)}
        stories={[lead, ...supporting]} renderCard={(item, featured) => card(item, true, featured)} />
    </section>
    {latest.length > 0 && <section id="latest" className={profileStyles.section}>
      <FacilityHeading id="latest-heading" centered>{`Latest from the ${kind}`}</FacilityHeading>
      <HorizontalMediaRail id="latest-hospital-stories" labelledBy="latest-heading" itemLabel="stories" heading={null}>
        {latest.map(item => card(item))}
      </HorizontalMediaRail>
    </section>}
    <dialog ref={player} data-lenis-prevent className={styles.player} aria-labelledby="facility-player-title" onClose={() => setVideo(null)}>
      {video && <><header><h3 id="facility-player-title">{video.title}</h3>
        <button type="button" onClick={() => player.current?.close()} aria-label="Close video"><X /></button></header>
        <iframe src={`https://www.youtube-nocookie.com/embed/${video.videoId}?autoplay=1&rel=0`} title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        <a href={video.href} target="_blank" rel="noreferrer">Watch on YouTube</a></>}
    </dialog>
  </div>;
}
