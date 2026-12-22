"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import type { SpecialityMeta } from "@/data/specialities";
import styles from "../specialities/page.module.css";

// Helper to determine destination URL (Cancer Care -> ?design=2)
function getCoEHref(slug: string): string {
  if (slug === "oncology") {
    return "/centre-of-excellence/oncology?design=2";
  }
  return `/centre-of-excellence/${slug}`;
}

export default function CentreOfExcellenceCard({ spec, showBadge = true, sizes = "(max-width: 768px) 100vw, (max-width: 1100px) 50vw, 33vw" }: { spec: SpecialityMeta; sizes?: string; showBadge?: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setIsHovered(true);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  return (
    <Link
      id={`coe-card-${spec.slug}`}
      aria-label={spec.name}
      className={styles.specialityCard}
      href={getCoEHref(spec.slug)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Image
        fill
        sizes={sizes}
        alt={spec.name}
        loading="lazy"
        src={spec.cardImage ?? spec.image}
        className={styles.cardImage}
      />
      {spec.video && (
        <video
          ref={videoRef}
          src={spec.video}
          className={`${styles.cardVideo} ${isHovered ? styles.cardVideoActive : ""}`}
          preload="none"
          muted
          loop
          playsInline
        />
      )}
      <div className={styles.cardOverlay} />

      {showBadge && (
        <div className={styles.cardTopBadges}>
          <span className={styles.cardCoEBadge}>
            <Star size={13} strokeWidth={2} aria-hidden="true" />
            <span>Centre of Excellence</span>
          </span>
        </div>
      )}

      <div className={styles.cardTextWrap}>
        {spec.stat && (
          <div className={styles.cardStats}>
            <div className={styles.metricValue}>{spec.stat.value}</div>
            <div className={styles.metricLabel}>{spec.stat.label}</div>
          </div>
        )}
        <div className={styles.specialityNameRow}>
          <span className={styles.specialityName}>{spec.name}</span>
          <ArrowRight className={styles.nameArrow} size={16} strokeWidth={2.5} />
        </div>
        <span className={styles.cardAction}>
          Explore Institute
          <span className={styles.actionUnderline} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
