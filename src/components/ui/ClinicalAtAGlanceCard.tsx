"use client";

import React from "react";
import Link from "next/link";
import SecondOpinionIcon from "@/components/ui/icons/SecondOpinionIcon";
import styles from "./ClinicalAtAGlanceCard.module.css";

interface ClinicalAtAGlanceCardProps {
  bookingHref?: string;
  onBookingClick?: () => void;
  desktopTitle?: string;
  desktopText?: string;
  desktopCtaLabel?: string;
  /** Pass null to suppress the mobile/tablet banner on single-CTA pages. */
  secondOpinionHref?: string | null;
  onSecondOpinionClick?: () => void;
  secondOpinionTitle?: string;
  secondOpinionSubtitle?: string;
  secondOpinionLabel?: string;
  mobileIcon?: React.ReactNode;
  className?: string;
  theme?: string;
}

export default function ClinicalAtAGlanceCard({
  bookingHref = "/book-an-appointment",
  onBookingClick,
  desktopTitle = "Clinical Care",
  desktopText = "Priority OPD consultations, multidisciplinary second opinions & cashless hospital admission (30+ TPAs).",
  desktopCtaLabel = "Check Consultations",
  secondOpinionHref = "/book-an-appointment?flow=second-opinion",
  onSecondOpinionClick,
  secondOpinionTitle = "Need a Second Opinion?",
  secondOpinionSubtitle = "Have your diagnosis or treatment plan reviewed by a senior NH specialist.",
  secondOpinionLabel = "Second Opinion",
  mobileIcon,
  className = "",
}: ClinicalAtAGlanceCardProps) {
  const showMobileStrip = Boolean(secondOpinionHref || onSecondOpinionClick);

  return (
    <>
      <div
        className={`${styles.actionStripContainer} ${styles.desktopBanner} ${className}`}
        role="region"
        aria-label={desktopTitle}
      >
        <div className={styles.labelGroup}>
          <h4 className={styles.bannerTitle}>{desktopTitle}</h4>
          <span className={styles.stripDivider} aria-hidden="true">&bull;</span>
          <p className={styles.stripText}>{desktopText}</p>
        </div>

        <div className={styles.buttonGroup}>
          {onBookingClick ? (
            <button
              type="button"
              onClick={onBookingClick}
              className={styles.checkConsultBtn}
              title={desktopCtaLabel}
            >
              <span>{desktopCtaLabel}</span>
            </button>
          ) : (
            <Link
              href={bookingHref}
              className={styles.checkConsultBtn}
              title={desktopCtaLabel}
            >
              <span>{desktopCtaLabel}</span>
            </Link>
          )}
        </div>
      </div>

      {/* Slim banner shown on mobile/tablet (<= 1100px) where the 2-CTA desktop
          right FAB rail collapses into the 1-CTA mobile bottom dock. */}
      {showMobileStrip && (
        <aside
          className={`${styles.mobileSecondOpinionStrip} ${className}`}
          aria-label={secondOpinionTitle}
        >
          <div className={styles.mobileSecondOpinionBody}>
            <span className={styles.mobileSecondOpinionIcon} aria-hidden="true">
              {mobileIcon ?? <SecondOpinionIcon size={20} />}
            </span>
            <div className={styles.mobileSecondOpinionCopy}>
              <p className={styles.mobileSecondOpinionTitle}>{secondOpinionTitle}</p>
              <p className={styles.mobileSecondOpinionSubtitle}>{secondOpinionSubtitle}</p>
            </div>
          </div>

          {onSecondOpinionClick ? (
            <button
              type="button"
              onClick={onSecondOpinionClick}
              className={styles.mobileSecondOpinionBtn}
              title={secondOpinionLabel}
            >
              {secondOpinionLabel}
            </button>
          ) : (
            <Link
              href={secondOpinionHref!}
              className={styles.mobileSecondOpinionBtn}
              title={secondOpinionLabel}
            >
              {secondOpinionLabel}
            </Link>
          )}
        </aside>
      )}
    </>
  );
}
