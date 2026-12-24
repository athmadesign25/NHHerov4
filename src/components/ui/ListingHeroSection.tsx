"use client";

import { useClinicalScrim } from "@/components/ui/ClinicalScrimPreview";
import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import FullFoldLibraryBackdrop from "./FullFoldLibraryBackdrop";
import React from "react";
import Link from "next/link";
import { motion, type MotionStyle } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import HeroParameters, { type HeroParameter } from "./HeroParameters";
import ListingHeroStats, { type ListingHeroStat } from "./ListingHeroStats";
export type { ListingHeroStat } from "./ListingHeroStats";
import { useLibraryHeroBlendShrink } from "@/lib/useHeroShrink";
import styles from "./ListingHeroSection.module.css";

export interface ListingHeroCta {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "white" | "primary" | "secondary" | "emergency" | "outline" | "ghost";
  icon?: React.ReactNode;
  ariaLabel?: string;
  external?: boolean;
}

export interface ListingHeroSectionProps {
  breadcrumbs: Array<{ label: string; href?: string }>;
  ancestorsOnly?: boolean;
  title: string | string[];
  titleSweepMs?: number;
  subtext: string | React.ReactNode;
  cta?: ListingHeroCta | React.ReactNode;
  parameters?: readonly HeroParameter[];
  /** Existing Speciality and Centre of Excellence presentation. */
  stats?: ListingHeroStat[];
  backgroundImage?: string;
  mobileBackgroundImage?: string;
  slides?: readonly string[];
  activeIndex?: number;
  imageAlt?: string;
  imagePriority?: boolean;
  rightFocal?: boolean;
  className?: string;
  children?: React.ReactNode;
  id?: string;
  shrinkOnScroll?: boolean;
  imagePosition?: string;
  heroMotionStyle?: MotionStyle;
  hideBackdropMedia?: boolean;
  fullFoldBelowId?: string;
  warmPhoto?: boolean;
}

export default function ListingHeroSection(props: ListingHeroSectionProps) {
  if (props.heroMotionStyle || props.shrinkOnScroll === false) return <ListingHeroContent {...props} />;
  return <ShrinkingListingHero {...props} />;
}

function ShrinkingListingHero(props: ListingHeroSectionProps) {
  const { heroMotionStyle, isFullFoldStage } = useLibraryHeroBlendShrink();
  return <ListingHeroContent {...props} heroMotionStyle={heroMotionStyle} isFullFoldStage={isFullFoldStage} />;
}

function ListingHeroContent({
  breadcrumbs,
  ancestorsOnly,
  title,
  titleSweepMs = 2400,
  subtext,
  cta,
  stats,
  parameters,
  backgroundImage = "/doctor_patient.png",
  mobileBackgroundImage,
  slides,
  activeIndex,
  imageAlt = "Doctor and clinical team providing compassionate healthcare",
  imagePriority = true,
  rightFocal = false,
  className = "",
  children,
  id,
  imagePosition,
  heroMotionStyle,
  hideBackdropMedia = false,
  fullFoldBelowId,
  warmPhoto,
  isFullFoldStage = false,
}: ListingHeroSectionProps & { isFullFoldStage?: boolean }) {
  const version = useClinicalScrim();
  const reduceMotion = usePrefersReducedMotion();
  const heroTheme = version === "v1" ? "light" : "dark";
  // Title content helper (TextSweepEffect or plain text)
  const titleWords = Array.isArray(title) ? title : [title];

  // CTA Renderer helper
  const renderCta = () => {
    if (!cta) return null;

    if (React.isValidElement(cta)) {
      return <div className={styles.ctaWrap}>{cta}</div>;
    }

    const ctaConfig = cta as ListingHeroCta;
    const variantClass =
      ctaConfig.variant === "emergency"
        ? styles.ctaBtnEmergency
        : ctaConfig.variant === "primary"
        ? styles.ctaBtnPrimary
        : ctaConfig.variant === "secondary"
        ? styles.ctaBtnSecondary
        : ctaConfig.variant === "outline"
        ? styles.ctaBtnOutline
        : ctaConfig.variant === "ghost"
        ? styles.ctaBtnGhost
        : styles.ctaBtnWhite; // Default is white hero button

    const content = (
      <>
        <span>{ctaConfig.label}</span>
        {ctaConfig.icon && <span className={styles.ctaIcon}>{ctaConfig.icon}</span>}
      </>
    );

    if (ctaConfig.href) {
      if (ctaConfig.external) {
        return (
          <div className={styles.ctaWrap}>
            <a
              href={ctaConfig.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.ctaBtn} ${variantClass}`}
              aria-label={ctaConfig.ariaLabel || ctaConfig.label}
            >
              {content}
            </a>
          </div>
        );
      }

      return (
        <div className={styles.ctaWrap}>
          <Link
            href={ctaConfig.href}
            className={`${styles.ctaBtn} ${variantClass}`}
            aria-label={ctaConfig.ariaLabel || ctaConfig.label}
          >
            {content}
          </Link>
        </div>
      );
    }

    return (
      <div className={styles.ctaWrap}>
        <button
          type="button"
          onClick={ctaConfig.onClick}
          className={`${styles.ctaBtn} ${variantClass}`}
          aria-label={ctaConfig.ariaLabel || ctaConfig.label}
        >
          {content}
        </button>
      </div>
    );
  };

  return (
    <>
    {fullFoldBelowId && (
      <FullFoldLibraryBackdrop
        src={backgroundImage} mobileSrc={mobileBackgroundImage} slides={slides} activeIndex={activeIndex} alt={imageAlt}
        priority={imagePriority} rightFocal={rightFocal} warmPhoto={warmPhoto}
        heroId={id} belowHeroId={fullFoldBelowId}
      />
    )}
    <div className={styles.heroOuterWrapper}>
      <motion.section
        className={`${styles.hero} ${className}`}
        data-nav-theme={heroTheme}
        data-scrim-mode={version}
        data-listing-hero
        data-right-focal={rightFocal ? "true" : undefined}
        id={id}
        style={heroMotionStyle}
      >
        {/* ── 1. BACKGROUND LAYERS & PARALLAX IMAGE ── */}
      <ClinicalHeroBackdrop
        src={backgroundImage} mobileSrc={mobileBackgroundImage}
        slides={slides}
        activeIndex={activeIndex}
        alt={imageAlt}
        priority={imagePriority}
        rightFocal={rightFocal}
        warmPhoto={warmPhoto}
        imagePosition={imagePosition}
        showMedia={!hideBackdropMedia && !(fullFoldBelowId && isFullFoldStage)}
      />

      {/* ── 2. FOREGROUND CONTENT (MATCHING BLOG LIBRARY ENTRANCE) ── */}
      <div className={styles.heroInner} data-listing-hero-content>
        <motion.div
          className={styles.heroContent}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.97, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Breadcrumbs */}
          {breadcrumbs && breadcrumbs.length > 0 && (
            <div className={styles.breadcrumbsContainer}>
              <Breadcrumbs items={breadcrumbs} theme={heroTheme} ancestorsOnly={ancestorsOnly} />
            </div>
          )}

          {/* Title */}
          <h1
            id={id ? `${id}-title` : "listing-hero-title"}
            tabIndex={-1}
            className={styles.heroTitle}
          >
            {reduceMotion ? titleWords[0] : <TextSweepEffect
              words={titleWords}
              sweepMs={titleSweepMs}
              delayMs={80}
              finalColor="var(--dyn-heading, #FFFFFF)"
            />}
          </h1>

          {/* Subtext */}
          {subtext && (
            <p className={styles.heroSubtitle}>
              {subtext}
            </p>
          )}

          {/* Button - CTA */}
          {cta && renderCta()}

          {/* And then below it - Stats */}
          {parameters ? <HeroParameters items={parameters} /> : stats && stats.length > 0 && (
            <ListingHeroStats stats={stats} compact={rightFocal && stats.length === 4} />
          )}

          {/* Optional Extra Children */}
          {children}
        </motion.div>
      </div>
    </motion.section>
  </div>
  </>
);
}
