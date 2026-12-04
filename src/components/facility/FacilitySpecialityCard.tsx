"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import cardStyles from "@/app/specialities/page.module.css";
import styles from "./FacilityProfile.module.css";
import type { ServiceCard } from "./serviceDirectory";

export default function FacilitySpecialityCard({ card }: { card: ServiceCard }) {
  const preview = useRef<HTMLVideoElement>(null);

  function startPreview() {
    const video = preview.current;
    if (video && window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
      video.currentTime = 0;
      void video.play().catch(() => {});
    }
  }

  return (
    <Link href={card.href} aria-label={`${card.actionLabel} · ${card.title}`} className={cardStyles.specialityCard}
      onMouseEnter={startPreview} onMouseLeave={() => preview.current?.pause()}>
      <Image src={card.image} alt="" fill className={cardStyles.cardImage}
        sizes="(max-width: 639px) 100vw, (max-width: 959px) 50vw, 33vw" />
      {card.video && (
        <video ref={preview} src={card.video} className={cardStyles.cardVideo} muted loop playsInline
          preload="none" aria-hidden="true"
          onPlaying={event => event.currentTarget.classList.add(cardStyles.cardVideoActive)}
          onPause={event => event.currentTarget.classList.remove(cardStyles.cardVideoActive)} />
      )}
      <div className={cardStyles.cardOverlay} />
      <div className={cardStyles.cardTextWrap}>
        {card.stat && (
          <div className={cardStyles.cardStats}>
            <span className={cardStyles.metricValue}>{card.stat.value}</span>
            <span className={cardStyles.metricLabel}>{card.stat.label} across NH</span>
          </div>
        )}
        <div className={cardStyles.specialityNameRow}>
          <h3 className={cardStyles.specialityName}>{card.title}</h3>
          <ArrowRight className={cardStyles.nameArrow} size={16} strokeWidth={2.5} aria-hidden="true" />
        </div>
        <span className={`${cardStyles.cardAction} ${styles.specialityAction}`}>
          {card.actionLabel}<span className={cardStyles.actionUnderline} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
