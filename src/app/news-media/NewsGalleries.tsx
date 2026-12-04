"use client";

import { useRef, useState, type ReactNode } from "react";
import { easeInOut, motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionStyle } from "framer-motion";
import { LIBRARY_WHITE_PAGE_VARS } from "@/lib/useHeroShrink";
import GalleryViewer from "./GalleryViewer";
import MediaExplorer from "./MediaExplorer";
import WebSeriesSection from "./WebSeriesSection";
import type { FacilityGallery, LibraryEntry, MediaStory } from "./media";
import styles from "./NewsMedia.module.css";

interface Props {
  hero?: ReactNode;
  galleries: FacilityGallery[];
  library: LibraryEntry[];
}

export default function NewsGalleries({ hero, galleries, library }: Props) {
  const [selection, open] = useState<MediaStory | null>(null);
  const series = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: series,
    // Flow the hero darkness continuously past Web Series, then resolve cleanly to white.
    offset: ["end 72%", "end 32%"],
  });
  const targetLightness = useTransform(scrollYProgress, [0, 1], [0, 1], { ease: easeInOut });
  const lightness = useSpring(targetLightness, { stiffness: 180, damping: 28, restDelta: 0.001 });
  const whiteMix = useTransform(lightness, [0, 1], ["0%", "100%"]);
  const ink = useTransform(lightness, value => value < 0.46 ? "var(--white)" : "var(--black)");
  const navTheme = useTransform(lightness, value => value < 0.46 ? "dark" : "light");
  const surfaceStyle: MotionStyle = {
    ...LIBRARY_WHITE_PAGE_VARS,
    backgroundColor: "var(--news-surface)",
    color: "var(--news-ink)",
    ["--news-white-mix" as string]: reducedMotion ? "100%" : whiteMix,
    ["--news-ink" as string]: reducedMotion ? "var(--black)" : ink,
    ["--section-nav-theme" as string]: reducedMotion ? "light" : navTheme,
    ["--dyn-heading" as string]: "var(--news-ink)",
    ["--dyn-subtitle" as string]: "var(--news-ink)",
  };
  return <motion.div className={styles.newsSurface} style={surfaceStyle}>
    {hero}
    <WebSeriesSection ref={series} />
    <MediaExplorer entries={library} galleries={galleries} onOpen={open} />
    {selection && <GalleryViewer story={selection} close={() => open(null)} />}
  </motion.div>;
}
