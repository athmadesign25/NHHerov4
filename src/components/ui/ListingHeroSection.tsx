"use client";

import ClinicalHeroBackdrop from "@/components/ui/ClinicalHeroBackdrop";
import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import RollingNumber from "@/components/ui/RollingNumber";
import { duration, ease } from "@/lib/motion";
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

export interface ListingHeroStat {
  value: string | number;
  label: string;
  suffix?: string;
}

export interface ListingHeroSectionProps {
  breadcrumbs: Array<{ label: string; href?: string }>;
  title: string | string[];
  titleSweepMs?: number;
  subtext: string | React.ReactNode;
  cta?: ListingHeroCta | React.ReactNode;
  stats?: ListingHeroStat[];
  backgroundImage?: string;
  imageAlt?: string;
  imagePriority?: boolean;
  rightFocal?: boolean;
  className?: string;
  children?: React.ReactNode;
  id?: string;
  shrinkOnScroll?: boolean;
  imagePosition?: string;
}

export default function ListingHeroSection({
  breadcrumbs,
  title,
  titleSweepMs = 1200,
  subtext,
  cta,
  stats,
  backgroundImage = "/doctor_patient.png",
  imageAlt = "Doctor and clinical team providing compassionate healthcare",
  imagePriority = true,
  rightFocal = false,
  className = "",
  children,
  id,
  shrinkOnScroll = true,
  imagePosition,
}: ListingHeroSectionProps) {
  const { heroMotionStyle } = useLibraryHeroBlendShrink();
  const heroShrinkStyle = shrinkOnScroll ? heroMotionStyle : undefined;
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
        : ""; // Default is white hero button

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
    <div className={styles.heroOuterWrapper}>
      <motion.section
        className={`${styles.hero} ${className}`}
        data-nav-theme="dark"
        id={id}
        style={heroShrinkStyle}
      >
        {/* ── 1. BACKGROUND LAYERS & PARALLAX IMAGE ── */}
      <ClinicalHeroBackdrop src={backgroundImage} alt={imageAlt} priority={imagePriority} rightFocal={rightFocal} imagePosition={imagePosition} />
