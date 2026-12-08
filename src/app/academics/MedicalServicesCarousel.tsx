"use client";

import Link from "next/link";
import RailScrollButton from "@/components/ui/RailScrollButton";
import edgeStyles from "@/components/ui/EdgeCarousel.module.css";
import CarouselPagination from "@/components/ui/CarouselPagination";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { Mail } from "lucide-react";
import { HOSPITALS_DIRECTORY_DATA } from "@/data/hospitalsDirectoryData";
import blog from "@/components/blog/MoreFromOurBlogCarousel.module.css";
import styles from "./Academics.module.css";
import CallIcon from "@/components/ui/icons/CallIcon";

const DETAILS_URL = "https://www.narayanahealth.org/academics";
const PHONE_DISPLAY = "+91 9844485485";
const PHONE_HREF = "tel:+919844485485";
// Every card carries the fellowship notice and contacts; only this one also shows the QR code.
const QR_SLIDE = 0;
const EMAIL = "venkatesh.r01@narayanahealth.org";

// Every directory hospital gets a card. Only those with a real Narayana photo show it; the rest
// currently point at generic stock placeholders (other brands' signage, a procedure photo), so
// they get a plain branded background until a real photo is supplied.
const HOSPITALS = HOSPITALS_DIRECTORY_DATA.map((h) => ({
  ...h,
  photo: h.image.startsWith("/speciality-media/") ? h.image : null,
}));

export default function MedicalServicesCarousel({ progress }: { progress: MotionValue<number> }) {
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const count = HOSPITALS.length;

  // Same dots as the blog carousel: 6px pills, 18px when active, colours follow the page's dark-to-white blend.
  const dotInactive = useTransform(progress, [0, 0.44, 0.64, 1], ["rgba(255, 255, 255, 0.28)", "rgba(255, 255, 255, 0.32)", "rgba(15, 23, 42, 0.20)", "rgba(15, 23, 42, 0.20)"]);
  const dotActive = useTransform(progress, [0, 0.44, 0.64, 1], ["rgba(255, 255, 255, 0.95)", "rgba(255, 255, 255, 0.95)", "#034EA2", "#034EA2"]);

  // Slide width plus the flex gap, so index maths follow the CSS instead of hard-coded sizes.
  const step = () => {
    const el = track.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return 0;
    return first.offsetWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);
  };

  const goTo = (i: number) => {
    const next = Math.max(0, Math.min(count - 1, i));
    setIndex(next);
    track.current?.scrollTo({ left: next * step(), behavior: "smooth" });
  };

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const slideStep = step();
      setAtStart(el.scrollLeft <= 2);
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
      if (slideStep) setIndex(Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / slideStep))));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [count]);

  return (
    <div className={styles.msCarousel} role="region" aria-roledescription="carousel" aria-label="Hospitals offering fellowships">
      <div className={`${styles.msViewport} ${edgeStyles.viewport}`} data-carousel-layout="edge">
        <ul ref={track} className={`${styles.msTrack} ${edgeStyles.track}`} data-fade-left={!atStart} data-fade-right={!atEnd}>
          {HOSPITALS.map((h, i) => (
            <li key={h.id} className={styles.msSlide} aria-roledescription="slide" aria-label={`${i + 1} of ${count}`}>
              <article className={styles.msCard}>
                {h.photo ? <Image
                  src={h.photo}
                  alt={h.name}
                  fill
                  sizes="(max-width: 768px) 82vw, 528px"
                  className={styles.msImage}
                  priority={i < 2}
                /> : <div className={styles.msFallback} role="img" aria-label={h.name} />}
                <div className={styles.msOverlay} />

                <div className={styles.msBody}>
                  <div className={styles.msInfo}>
                    <h3 className={styles.msHeading}>Fellowship Offered for Foreign National Students/Trainees.</h3>
                    <div className={styles.msSlot}>
                      <div className={styles.msResting}>
                        <div className={styles.msContactRow}>
                          {i === QR_SLIDE && (
                            <div className={styles.msQr}>
                              <Image src="/images/academics/fellowship-qr.svg" alt="QR code for fellowship details" width={96} height={96} unoptimized />
                            </div>
                          )}
                          <div className={styles.msContactBlock}>
                            <h4 className={styles.msSubheading}>Contact Details</h4>
                            <ul className={styles.msContacts}>
                              <li><a href={PHONE_HREF}><CallIcon aria-hidden="true" /><span>{PHONE_DISPLAY}</span></a></li>
                              <li><a href={`mailto:${EMAIL}`}><Mail aria-hidden="true" /><span>{EMAIL}</span></a></li>
                            </ul>
                          </div>
                        </div>
                      </div>
                      <Link href={DETAILS_URL} className={styles.msViewBtn}>View details</Link>
                    </div>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>

        <RailScrollButton direction="previous" placement="edge" className={edgeStyles.arrow}
          onClick={() => goTo(index - 1)} disabled={atStart} aria-label="Previous hospital" />
        <RailScrollButton direction="next" placement="edge" className={edgeStyles.arrow}
          onClick={() => goTo(index + 1)} disabled={atEnd || index === count - 1} aria-label="Next hospital" />
      </div>
      <motion.div className={blog.controlsRow} style={{
        ["--carousel-dot-current" as string]: dotActive,
        ["--carousel-dot-ink" as string]: dotInactive,
      }}>
        <CarouselPagination count={Math.min(count, 6)} activeIndex={Math.min(index, 5)} onSelect={goTo} label="Hospital" />
      </motion.div>
    </div>
  );
}
