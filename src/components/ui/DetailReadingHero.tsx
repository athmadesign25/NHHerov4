"use client";

import { useId, type ReactNode } from "react";
import { motion, type MotionStyle } from "framer-motion";
import BlogLanguageChanger from "@/components/blog/BlogLanguageChanger";
import Breadcrumbs from "./Breadcrumbs";
import ClinicalHeroBackdrop from "./ClinicalHeroBackdrop";
import { useClinicalScrim } from "./ClinicalScrimPreview";
import DetailHeroCopy from "./DetailHeroCopy";
import DetailHeroLink from "./DetailHeroLink";
import HeroParameters, { type HeroParameter, type HeroMilestone } from "./HeroParameters";
import styles from "./DetailReadingHero.module.css";

interface Props {
  style: MotionStyle;
  id?: string;
  image: string;
  mobileImage?: string;
  /** Rotating photos (crossfade) with the active one selected. */
  slides?: readonly string[];
  activeIndex?: number;
  /** Makes the title a plain link instead of the sweep-in text. */
  titleHref?: string;
  imageAlt?: string;
  rightFocal?: boolean;
  /** Warm NH-palette photo kept outside the clinical library path; picks the warm phone scrim. Inferred from the path when omitted. */
  warmPhoto?: boolean;
  /** Variants: looping video, custom media (e.g. a film), or hide the photo while a full-fold backdrop shows it. */
  videoSrc?: string;
  renderMedia?: (className: string) => ReactNode;
  showMedia?: boolean;
  parent?: { label: string; href: string };
  ancestors?: { label: string; href: string }[];
  currentLabel?: string;
  title: string;
  introduction?: string;
  primaryAction?:
    | { href: string; label: string; onClick?: never }
    | { onClick: () => void; label: string; href?: never };
  byline?: ReactNode;
  secondaryAction?: ReactNode;
  /** The language switcher sits beside the button on article-style pages. */
  languageSwitcher?: boolean;
  metrics?: readonly HeroParameter[];
  milestone?: HeroMilestone;
  /** Fade the bottom edge into this colour so it blends with a dark section below. */
  bottomBlend?: string;
}

export default function DetailReadingHero({
  style, id, image, mobileImage, slides, activeIndex, titleHref, imageAlt, rightFocal, warmPhoto, videoSrc, renderMedia, showMedia, parent, currentLabel, title, introduction,
  primaryAction, byline, secondaryAction, languageSwitcher = false, metrics, milestone, bottomBlend, ancestors = [],
}: Props) {
  const titleId = useId();
  const version = useClinicalScrim();
  const theme = version === "v1" ? "light" : "dark";

  return (
    <motion.section id={id} className={styles.hero} style={style} data-nav-theme={theme} data-scrim-mode={version} data-detail-hero aria-labelledby={titleId}>
      <ClinicalHeroBackdrop src={image} mobileSrc={mobileImage} slides={slides} activeIndex={activeIndex} alt={imageAlt} rightFocal={rightFocal} warmPhoto={warmPhoto} videoSrc={videoSrc} renderMedia={renderMedia} showMedia={showMedia} />
      {bottomBlend && <div className={styles.bottomBlend} style={{ ["--blend-color" as string]: bottomBlend }} aria-hidden="true" />}
      <div className={styles.content}>
        <Breadcrumbs className={styles.breadcrumbs} theme={theme} showFullPath={ancestors.length > 0}
          items={[{ label: "Home", href: "/" }, ...ancestors, ...(parent ? [parent] : []), { label: currentLabel ?? title }]} />
        <DetailHeroCopy titleId={titleId} title={title} introduction={introduction} byline={byline} titleHref={titleHref} />
        {(primaryAction || secondaryAction || languageSwitcher) && (
          <div className={styles.actions}>
            {primaryAction && (
              primaryAction.onClick
                ? <DetailHeroLink onClick={primaryAction.onClick}>{primaryAction.label}</DetailHeroLink>
                : <DetailHeroLink href={primaryAction.href}>{primaryAction.label}</DetailHeroLink>
            )}
            {secondaryAction}
            {languageSwitcher && <BlogLanguageChanger theme={theme} variant="hero" />}
          </div>
        )}
        {(metrics && metrics.length > 0) && (
          <div className={styles.metricsRow}>
            <HeroParameters items={metrics} trailing={milestone} />
          </div>
        )}
      </div>
    </motion.section>
  );
}
