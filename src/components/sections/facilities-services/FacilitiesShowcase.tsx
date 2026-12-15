"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useInView, useReducedMotion } from "framer-motion";
import { Activity, Baby, Droplets, HeartPulse, ScanLine, Stethoscope } from "lucide-react";
import { duration } from "@/lib/motion";
import carouselStyles from "@/components/ui/WholeCardCarousel.module.css";
import styles from "./FacilitiesShowcase.module.css";

export interface FacilityPhoto { src: string; alt: string }

const facilityIcon = (label: string) => /labour|delivery|baby|nicu/i.test(label) ? Baby
  : /cath|cardio|ecg|echo|heart/i.test(label) ? HeartPulse
  : /radiology|scan|ultrasound|x-ray|\bct\b|mri/i.test(label) ? ScanLine
  : /dialysis|blood/i.test(label) ? Droplets
  : /critical|icu|ccu|ecmo/i.test(label) ? Activity : Stethoscope;

/** The lead photo, then the stock facility photos that match the listed services. */
export function facilityShowcasePhotos(items: readonly string[], lead: FacilityPhoto): FacilityPhoto[] {
  const labels = items.join(" ");
  return [
    { ...lead, include: true },
    { src: "/images/cardiac/heart_transplant_icu.jpg", alt: "Critical care monitoring and intensive care facilities", include: /critical|icu|ccu|nicu/i.test(labels) },
    { src: "/bento-advanced-technology.jpg", alt: "Advanced diagnostic imaging at Narayana Health", include: /radiology|scan|x-ray|diagnos|cath/i.test(labels) },
    { src: "/images/cardiac/cardiac_surgery_or.jpg", alt: "Operating theatre and surgical care facilities", include: /operat|theatre|\bOTs?\b|surg/i.test(labels) },
  ].filter(item => item.include).map(({ src, alt }) => ({ src, alt }));
}

interface Props {
  items: readonly string[];
  photos: readonly FacilityPhoto[];
  /** Emergency pages keep the reserved emergency red on the icons. */
  tone?: "brand" | "emergency";
  className?: string;
}

export default function FacilitiesShowcase({ items, photos, tone = "brand", className = "" }: Props) {
  const calm = useReducedMotion();
  const gallery = useRef<HTMLDivElement>(null);
  const galleryVisible = useInView(gallery, { amount: 0.15 });
  const [shown, setShown] = useState({ current: 0, previous: 0 });
  const loaded = useRef(new Set<number>());
  const [interacting, setInteracting] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (calm || interacting || focused || !galleryVisible || photos.length < 2) return;
    const timer = window.setInterval(() => setShown(state => {
      const next = (state.current + 1) % photos.length;
      return loaded.current.has(next) ? { current: next, previous: state.current } : state;
    }), duration.slow * 8 * 1000);
    return () => window.clearInterval(timer);
  }, [calm, interacting, focused, galleryVisible, photos.length]);
  const current = shown.current % Math.max(photos.length, 1);

  return <div className={`${styles.card} ${className}`} data-tone={tone}>
    <div ref={gallery} className={styles.gallery} role="region" aria-label="Facilities photographs" aria-roledescription="carousel"
      onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}
      onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false); }}>
      {photos.map((item, index) => <div key={item.src}
        className={`${styles.photo} ${current === index ? styles.photoActive : shown.previous === index ? styles.photoPrevious : ""}`}
        data-active={current === index} aria-hidden={current !== index}>
        <Image src={item.src} alt="" fill sizes="100vw" className={styles.ambient} aria-hidden="true" />
        <div className={styles.subject}><Image src={item.src} alt={item.alt} fill sizes="100vw" loading={galleryVisible ? "eager" : "lazy"} onLoad={() => loaded.current.add(index)} /></div>
      </div>)}
      {photos.length > 1 && <div className={`${carouselStyles.pagination} ${styles.dots}`} aria-label="Facilities photograph positions">
        {photos.map((item, index) => <button key={item.src} type="button" aria-label={`Show ${item.alt.toLowerCase()}`} aria-current={current === index ? "true" : undefined}
          onClick={() => { if (loaded.current.has(index)) setShown(state => ({ current: index, previous: state.current })); }}><span /></button>)}
      </div>}
    </div>
    <ul className={styles.list}>{items.map(label => {
      const Icon = facilityIcon(label);
      return <li key={label}><span className={styles.iconBox}><Icon aria-hidden="true" /></span><span>{label.replace(/\.$/, "").split(/:\s|\swith\s|\sincluding\s/i)[0].replace(/[,;]\s*$/, "")}</span></li>;
    })}</ul>
  </div>;
}
