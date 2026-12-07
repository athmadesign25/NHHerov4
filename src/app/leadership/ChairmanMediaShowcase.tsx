"use client";

import { useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import BlogArticleCard from "@/components/blog/BlogArticleCard";
import HorizontalMediaRail from "@/components/ui/HorizontalMediaRail";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import DoctorProfileVideoDialog from "@/app/doctors/[slug]/DoctorProfileVideoDialog";
import type { DoctorProfileVideo } from "@/features/search/doctorProfileMedia";
import styles from "./ChairmanMediaShowcase.module.css";

export interface ChairmanMediaItem {
  id: string;
  kind: "video" | "media";
  title: string;
  image: string;
  href?: string;
  external?: boolean;
  videoId?: string;
  cropMode?: "portrait";
}

export default function ChairmanMediaShowcase({
  items,
  videos,
}: {
  items: readonly ChairmanMediaItem[];
  videos: readonly DoctorProfileVideo[];
}) {
  const [activeVideo, setActiveVideo] = useState<DoctorProfileVideo | null>(null);
  const reducedMotion = useReducedMotion();

  const videoById = useMemo(
    () => new Map(videos.map(video => [video.id, video])),
    [videos],
  );

  if (!items.length) return null;

  return (
    <section
      id="chairman-media"
      className={styles.section}
      data-nav-theme="light"
      aria-labelledby="chairman-media-heading"
    >
      <div className={styles.headerInner}>
        <h2 id="chairman-media-heading" className={styles.title}>
          {reducedMotion ? (
            "In conversation with Dr. Shetty"
          ) : (
            <TextSweepEffect
              words={["In conversation with Dr. Shetty"]}
              finalColor="var(--color-text)"
            />
          )}
        </h2>
      </div>

      <div className={styles.railWrap}>
        <HorizontalMediaRail
          id="chairman-media-rail"
          labelledBy="chairman-media-heading"
          itemLabel="Chairman talks and media"
          heading={null}
          variant="gallery"
        >
          {items.map(item => {
            const matchedVideo = item.videoId ? videoById.get(item.videoId) : undefined;
            const cropClass = item.cropMode === "portrait" ? styles.portraitFocus : "";

            return (
              <div key={item.id} className={`${styles.cardWrap}${cropClass ? ` ${cropClass}` : ""}`}>
                <BlogArticleCard
                  title={item.title}
                  href={item.href}
                  image={item.image}
                  headingLevel="h3"
                  mediaType={item.kind === "video" ? "video" : "article"}
                  previewVideoId={item.videoId}
                  landscape
                  external={item.external}
                  eager
                  sizes="(max-width: 768px) 84vw, 512px"
                  onPlay={matchedVideo ? () => setActiveVideo(matchedVideo) : undefined}
                />
              </div>
            );
          })}
        </HorizontalMediaRail>
      </div>

      {activeVideo && (
        <DoctorProfileVideoDialog
          videos={videos}
          initialVideo={activeVideo}
          doctorName="Dr. Devi Prasad Shetty"
          tone="light"
          onClose={() => setActiveVideo(null)}
        />
      )}
    </section>
  );
}
