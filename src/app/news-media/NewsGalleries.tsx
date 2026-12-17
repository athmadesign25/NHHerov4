"use client";

import { useState, type ReactNode } from "react";
import { motion, type MotionStyle } from "framer-motion";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import GalleryViewer from "./GalleryViewer";
import MediaExplorer from "./MediaExplorer";
import type { FacilityGallery, LibraryEntry, MediaStory } from "./media";
import styles from "./NewsMedia.module.css";

interface Props {
  hero?: ReactNode;
  galleries: FacilityGallery[];
  library: LibraryEntry[];
}

export default function NewsGalleries({ hero, galleries, library }: Props) {
  const [selection, open] = useState<MediaStory | null>(null);
  const { pageMotionStyle } = useLibraryHeroBlendShrink();
  const surfaceStyle: MotionStyle = {
    ...pageMotionStyle,
    ["--news-ink" as string]: "var(--dyn-heading)",
  };
  return (
    <motion.div className={styles.newsSurface} style={surfaceStyle}>
      <div>{hero}</div>
      <div data-nav-theme="light">
        <MediaExplorer entries={library} galleries={galleries} onOpen={open} />
      </div>
      {selection && <GalleryViewer story={selection} close={() => open(null)} />}
    </motion.div>
  );
}
