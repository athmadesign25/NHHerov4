"use client";

import { useId, type ReactNode } from "react";
import { motion, type MotionStyle } from "framer-motion";
import BlogLanguageChanger from "@/components/blog/BlogLanguageChanger";
import Breadcrumbs from "./Breadcrumbs";
import ClinicalHeroBackdrop from "./ClinicalHeroBackdrop";
import { useClinicalScrim } from "./ClinicalScrimPreview";
import ClinicalScrimToggle from "./ClinicalScrimToggle";
import DetailHeroCopy from "./DetailHeroCopy";
import DetailHeroLink from "./DetailHeroLink";
import HeroParameters, { type HeroParameter } from "./HeroParameters";
import styles from "./DetailReadingHero.module.css";

interface Props {
  style: MotionStyle;
  image: string;
  imageAlt?: string;
  rightFocal?: boolean;
  parent: { label: string; href: string };
  currentLabel?: string;
  title: string;
  introduction?: string;
  primaryAction: { href: string; label: string };
  byline?: ReactNode;
  secondaryAction?: ReactNode;
  metrics: readonly HeroParameter[];
}

export default function DetailReadingHero({
  style, image, imageAlt, rightFocal, parent, currentLabel, title, introduction,
  primaryAction, byline, secondaryAction, metrics,
}: Props) {
  const titleId = useId();
  const version = useClinicalScrim();
  const theme = version === "v1" ? "light" : "dark";

  return (
    <motion.section className={styles.hero} style={style} data-nav-theme={theme} data-scrim-mode={version} aria-labelledby={titleId}>
      <ClinicalScrimToggle />
      <ClinicalHeroBackdrop src={image} alt={imageAlt} rightFocal={rightFocal} />
      <div className={styles.content}>
        <Breadcrumbs className={styles.breadcrumbs} theme={theme}
          items={[{ label: "Home", href: "/" }, parent, { label: currentLabel ?? title }]} />
        <DetailHeroCopy titleId={titleId} title={title} introduction={introduction} byline={byline} />
        <div className={styles.actions}>
          <DetailHeroLink href={primaryAction.href}>{primaryAction.label}</DetailHeroLink>
          {secondaryAction}
          <BlogLanguageChanger theme={theme} variant="hero" />
        </div>
        <HeroParameters items={metrics} />
      </div>
    </motion.section>
  );
}
