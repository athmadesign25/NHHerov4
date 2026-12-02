import { useEffect, useState } from "react";
import Image, { getImageProps } from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ABOUT_TIMELINE_MILESTONES as milestones } from "@/data/aboutUsData";
import { duration, ease } from "@/lib/motion";
import styles from "./AboutTimelineSection.module.css";

function loadPhoto(index: number) {
  const { props } = getImageProps({ src: milestones[index].image, alt: "", fill: true, sizes: "100vw" });
  const image = new window.Image();
  image.sizes = "100vw";
  image.srcset = props.srcSet ?? "";
  image.src = props.src;
  return image.decode();
}

export default function TimelineBackdrop({ index, nearby, reduced }: {
  index: number;
  nearby: boolean;
  reduced: boolean;
}) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!nearby) return;
    let current = true;
    // Keep the last photograph painted until the selected image is ready to composite.
    loadPhoto(index).then(() => {
      if (!current) return;
      setShown(index);
      for (const neighbour of [index - 1, index + 1]) {
        if (milestones[neighbour]) void loadPhoto(neighbour).catch(() => {});
      }
    }).catch(() => {});
    return () => { current = false; };
  }, [index, nearby]);

  const milestone = milestones[shown];

  return (
    <div className={styles.backdrop} aria-hidden="true">
      <AnimatePresence initial={false}>
        <motion.div key={shown} className={styles.photo}
          initial={{ opacity: 1 }} animate={{ opacity: 1, zIndex: 0 }}
          exit={{ opacity: 0, zIndex: 1 }}
          transition={{ opacity: { duration: reduced ? 0 : duration.slowest, ease: ease.standard }, zIndex: { duration: 0 } }}>
          <Image className={styles.softPhoto} src={milestone.image} alt="" fill sizes="100vw" />
          <div className={styles.subject}>
            <Image src={milestone.image} alt="" fill sizes="100vw" style={{ objectPosition: milestone.imagePosition }} />
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
