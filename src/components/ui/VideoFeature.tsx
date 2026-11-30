"use client";

import React from "react";
import Image from "next/image";
import { Play, X } from "lucide-react";
import styles from "./VideoFeature.module.css";

/**
 * VideoFeature -- one large video, poster first, player on demand.
 *
 * This is the "Inside the Emergency Room" block on /emergency, which today
 * borrows its chrome from DoctorOverviewCarousel.module.css -- a carousel
 * stylesheet imported by a page that has no carousel, purely for the play
 * button and the thumbnail wash. The same poster-then-iframe pattern also
 * appears in DoctorProfileVideoCard, CsrHero and BlogArticleCard.
 *
 * The iframe mounts only after the click. That is not an optimisation
 * detail: a YouTube embed is roughly a megabyte of third-party JavaScript
 * and several cookies, and mounting it on page load would put it in the LCP
 * path of a section most visitors scroll past.
 */
export type VideoSource =
  | { kind: "youtube"; id: string; start?: number }
  | { kind: "file"; src: string };

export interface VideoFeatureProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  source: VideoSource;
  poster: { src: string; alt: string };
  /** Names the player for assistive tech, and titles the iframe. */
  title: string;
  /** Drawn over the poster, under the play button. */
  caption?: React.ReactNode;
  aspect?: "16/9" | "21/9" | "4/3" | "1/1";
  radius?: "none" | "md" | "lg" | "xl";
  /** Full-bleed posters want no scrim; captioned ones need it. */
  scrim?: boolean;
  sizes?: string;
  /** Above the fold. Passed through to the poster. */
  priority?: boolean;
}

export function VideoFeature({
  source,
  poster,
  title,
  caption,
  aspect = "16/9",
  radius = "lg",
  scrim = true,
  sizes = "(max-width: 768px) 100vw, (max-width: 1336px) calc(100vw - 96px), 1240px",
  priority = false,
  className = "",
  ...props
}: VideoFeatureProps) {
  const [playing, setPlaying] = React.useState(false);
  const playRef = React.useRef<HTMLButtonElement>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);

  // Focus has to follow the control that replaced the one you pressed, or a
  // keyboard user lands back at the top of the document.
  React.useEffect(() => {
    if (playing) closeRef.current?.focus();
  }, [playing]);

  const close = React.useCallback(() => {
    setPlaying(false);
    playRef.current?.focus();
  }, []);

  const embedSrc =
    source.kind === "youtube"
      ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(source.id)}` +
        `?autoplay=1&rel=0&modestbranding=1&playsinline=1` +
        (source.start ? `&start=${source.start}` : "")
      : null;

  return (
    <div
      className={[styles.feature, className].filter(Boolean).join(" ")}
      data-aspect={aspect}
      data-radius={radius}
      {...props}
    >
      <div
        className={styles.frame}
        onKeyDown={(event) => {
          if (event.key === "Escape" && playing) {
            event.preventDefault();
            close();
          }
        }}
      >
        {playing ? (
          <>
            {embedSrc ? (
              <iframe
                className={styles.player}
                src={embedSrc}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                className={styles.player}
                src={(source as { kind: "file"; src: string }).src}
                poster={poster.src}
                controls
                autoPlay
                playsInline
              />
            )}
            <button
              ref={closeRef}
              type="button"
              className={styles.close}
              onClick={close}
              aria-label={`Close ${title}`}
            >
              <X aria-hidden="true" />
            </button>
          </>
        ) : (
          <>
            <Image
              className={styles.poster}
              src={poster.src}
              alt={poster.alt}
              fill
              sizes={sizes}
              priority={priority}
            />
            {scrim && <div className={styles.scrim} aria-hidden="true" />}
            <button
              ref={playRef}
              type="button"
              className={styles.play}
              onClick={() => setPlaying(true)}
              aria-label={`Play ${title}`}
            >
              {/* Nudged right because a triangle's optical centre is left of
                  its bounding box, so a centred one looks off-centre. */}
              <Play aria-hidden="true" fill="currentColor" strokeWidth={0} />
            </button>
            {caption && <div className={styles.caption}>{caption}</div>}
          </>
        )}
      </div>
    </div>
  );
}
