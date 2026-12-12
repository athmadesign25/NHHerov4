"use client";

import { useLayoutEffect, useRef, useState, type ReactNode, type ComponentProps } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { duration, ease } from "@/lib/motion";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import styles from "./ProfileHero.module.css";

interface Props {
  title: string;
  headingId: string;
  breadcrumbs: ComponentProps<typeof Breadcrumbs>["items"];
  image?: string;
  imageAlt?: string;
  fallback?: string;
  badge?: ReactNode;
  share?: ReactNode;
  children: ReactNode;
  action?: ReactNode;
}

export default function ProfileHero({ title, headingId, breadcrumbs, image, imageAlt = "", fallback, badge, share, children, action }: Props) {
  const [failedImage, setFailedImage] = useState<string>();
  const reduced = useReducedMotion();
  const { heroMotionStyle, isMobile } = useLibraryHeroBlendShrink();
  const hasPortrait = !!image && image !== failedImage;
  const nameRef = useRef<HTMLHeadingElement>(null);
  const shareRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const name = nameRef.current;
    const control = shareRef.current;
    if (!name || !control) return;
    const range = document.createRange();
    const alignShare = () => {
      const text = name.firstChild;
      const box = name.getBoundingClientRect();
      if (!(text instanceof Text) || !box.width) return;
      let firstWord: DOMRect | undefined;
      let lineEnd = box.left;
      // A whole-line range can include the space where a balanced name wraps.
      for (const word of text.data.matchAll(/\S+/g)) {
        range.setStart(text, word.index);
        range.setEnd(text, word.index + word[0].length);
        const fragment = range.getClientRects()[0];
        if (!fragment) continue;
        firstWord ??= fragment;
        if (fragment.top > firstWord.top + 1) break;
        lineEnd = fragment.right;
      }
      // Convert the unused width of line one back to layout pixels during hero scaling.
      const offset = (lineEnd - box.right) * parseFloat(getComputedStyle(name).width) / box.width;
      control.style.insetInlineStart = `${offset}px`;
    };
    alignShare();
    const observer = new ResizeObserver(alignShare);
    observer.observe(name);
    document.fonts.addEventListener("loadingdone", alignShare);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", alignShare);
    };
  }, [title, share]);
  return <div className={styles.heroStage} data-profile-hero-boundary>
    <motion.header className={styles.hero} style={reduced || isMobile ? undefined : heroMotionStyle}
      aria-labelledby={headingId} data-portrait={hasPortrait} data-nav-theme="dark" data-profile-hero>
      <div className={styles.portrait}>
        {hasPortrait ? <Image src={image} alt={imageAlt} fill sizes="(max-width: 767px) 100vw, 60vw" preload className={styles.photo} onError={() => setFailedImage(image)} />
          : <div className={styles.photoFallback} role={fallback ? "img" : undefined}
              aria-label={fallback ? `${title}, photo unavailable` : undefined} aria-hidden={!fallback || undefined}><span aria-hidden>{fallback}</span></div>}
      </div>
      <div className={styles.scrim} aria-hidden />
      <div className={styles.inner}>
        <div className={styles.content}>
          <motion.div className={styles.identity} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: duration.slow, ease: ease.out }}>
            <Breadcrumbs className={styles.breadcrumbs} theme="dark" items={breadcrumbs} />
            {badge}
            <div className={styles.headingRow}>
              <h1 ref={nameRef} className={styles.name} id={headingId}>{title}</h1>
              {share && <div ref={shareRef} className={styles.share} data-profile-hero-share>{share}</div>}
            </div>
            <div className={styles.clinicalDetails}>{children}</div>
            {action}
          </motion.div>
        </div>
      </div>
    </motion.header>
  </div>;
}
