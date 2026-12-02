"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, View } from "lucide-react";
import styles from "./FacilityGallery.module.css";

export default function FacilityGallery({ gallery, name, tour }: { gallery: string[]; name: string; tour: string }) {
  const strip = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const multiple = gallery.length > 1;

  useEffect(() => {
    const el = strip.current;
    if (!el || !multiple) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [multiple]);

  function step(direction: number) {
    const animation = strip.current?.getAnimations()[0];
    if (!animation?.effect) return;
    const period = Number(animation.effect.getTiming().duration);
    const stepTime = period / gallery.length;
    const position = Math.round(Number(animation.currentTime) / stepTime);
    animation.currentTime = ((position - direction + gallery.length) % gallery.length) * stepTime;
  }

  return <div className={styles.gallery}>
    <div className={styles.window}>
      <div ref={strip} className={styles.strip} data-loop={multiple || undefined}
        data-running={visible} style={{ "--frames": gallery.length } as CSSProperties}>
        {(multiple ? [...gallery, ...gallery] : gallery).map((src, i) =>
          <div className={styles.frame} key={i} aria-hidden={i >= gallery.length || undefined}>
            <Image src={src} alt={i < gallery.length ? `${name}, photograph ${i + 1}` : ""} fill sizes="(max-width: 768px) 90vw, 48vw" />
          </div>
        )}
      </div>
    </div>
    <div className={styles.controls}>
      {multiple && <div className={styles.transport} role="group" aria-label="Hospital gallery">
        <button aria-label="Previous gallery photograph" onClick={() => step(-1)}><ChevronLeft /></button>
        <button aria-label="Next gallery photograph" onClick={() => step(1)}><ChevronRight /></button>
      </div>}
      {tour && <a href={tour} target="_blank" rel="noreferrer"><View /> Virtual tour</a>}
    </div>
  </div>;
}
