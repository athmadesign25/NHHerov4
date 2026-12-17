"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, ArrowUpRight } from "lucide-react";
import PhotoControls from "@/components/facility/PhotoControls";
import type { MediaStory } from "./media";
import { formatDate } from "./MediaTile";
import styles from "./NewsMedia.module.css";

export default function GalleryViewer({ story, close }: { story: MediaStory; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, select] = useState(0);
  const photos = story.photos || [];
  const photo = photos[index];
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => { element?.close(); };
  }, []);
  return <dialog ref={dialog} data-lenis-prevent className={styles.viewer} aria-labelledby="media-viewer-title"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) close(); }}
    onKeyDown={event => {
      if (photos.length > 1 && (event.key === "ArrowRight" || event.key === "ArrowLeft")) {
        event.preventDefault();
        select((index + photos.length + (event.key === "ArrowRight" ? 1 : -1)) % photos.length);
      }
    }}>
    <article>
      <div className={styles.viewerFrame}>
        {story.videoId ? <iframe title={story.title} allowFullScreen
          src={`https://www.youtube-nocookie.com/embed/${story.videoId}?autoplay=1&rel=0`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" /> :
          <Image src={photo?.src || story.image} alt={photo?.caption || story.title} fill sizes="(max-width: 768px) 100vw, 70vw" />}
        <button type="button" autoFocus className={styles.viewerClose} data-booking-corner aria-label="Close gallery" onClick={close}><X size={20} aria-hidden /></button>
      </div>
      <div className={styles.viewerCaption}>
        <span className={styles.eyebrow}>{story.kind}{story.date && " · " + formatDate(story.date)}</span>
        <h2 id="media-viewer-title">{story.title}</h2>
        <p>{story.source}</p>
        {photo && <p className={styles.summary} aria-live="polite">{photo.caption}</p>}
        <div className={styles.viewerFoot}>
          <PhotoControls count={photos.length} index={index} select={select} label="photo" images={photos.map((p) => p.src)} />
          {story.href && (story.href.startsWith("/") ? (
            <Link href={story.href} className={styles.storyLink} onClick={close}>
              Read full report <ArrowUpRight size={16} aria-hidden />
            </Link>
          ) : (
            <a href={story.href} target="_blank" rel="noopener noreferrer" className={styles.storyLink}>
              {story.videoId ? "Watch on YouTube" : "Read event report"} <ArrowUpRight size={16} aria-hidden />
            </a>
          ))}
        </div>
      </div>
    </article>
  </dialog>;
}
