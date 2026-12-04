"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import speciality from "@/app/specialities/page.module.css";
import type { FacilityGallery, MediaStory } from "./media";
import MediaTile from "./MediaTile";
import styles from "./NewsMedia.module.css";

export default function FacilityGalleryRow({ unit, previews, open }: { unit: FacilityGallery; previews: MediaStory[]; open: (value: MediaStory) => void }) {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const items = unit.stories;
  return <article className={styles.facilityRow} data-empty={!items.length || undefined}>
    <div className={styles.facilityIdentity}>
      <Image src={unit.image} alt="" fill sizes="(max-width: 768px) 100vw, 32vw"
        className={unit.type === "hospital" ? styles.hospitalPhoto : undefined} />
      <div className={styles.whiteFade} />
      <div className={styles.identityCopy}>
        <span className={styles.location}><MapPin size={14} />{unit.place}</span>
        <h4><Link href={unit.href}>{unit.name}<ArrowUpRight size={16} /></Link></h4>
        {items.length > 0 && <Link href={unit.href + "#media-gallery"} className={styles.galleryAction}
          aria-label={`Open gallery for ${unit.name}, ${items.length} stories`}>
          <span className={styles.actionLabel}>Open gallery <ArrowRight size={16} aria-hidden />
            <span className={speciality.actionUnderline} aria-hidden />
          </span>
          <span className={styles.storyCount}>{items.length} {items.length === 1 ? "story" : "stories"}</span>
        </Link>}
      </div>
    </div>
    {previews.length ? <div className={styles.windows} onPointerLeave={() => setActive(0)} data-lenis-prevent-horizontal>
      {previews.map((story, i) => <motion.div key={story.href} className={styles.window} layout={!reduced}
        transition={{ layout: { duration: duration.slow, ease: ease.out } }} data-active={i === active}
        onPointerEnter={event => { if (event.pointerType === "mouse") setActive(i); }} onFocus={() => setActive(i)}>
        <MediaTile small story={story} onOpen={() => open(story)} />
      </motion.div>)}
    </div> : items.length ? null : <p className={styles.noStories}>No published stories in this gallery yet.</p>}
  </article>;
}
