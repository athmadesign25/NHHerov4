"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { Hospital, Video } from "lucide-react";
import styles from "./ProfileLocationCard.module.css";

interface Props {
  title: string;
  name: ReactNode;
  image?: { src: string; alt: string };
  kind?: "Hospital" | "Clinic" | "Centre";
  mode?: "hospital" | "video";
  description?: string;
  bookable?: boolean;
  children: ReactNode;
}

export default function ProfileLocationCard({ title, name, image, kind, mode = "hospital", description, bookable = false, children }: Props) {
  const [failed, setFailed] = useState<string>();
  const Icon = mode === "video" ? Video : Hospital;
  return <li className={styles.card} data-bookable={bookable} data-mode={mode}>
    <div className={styles.media}>
      {image && image.src !== failed ? <Image src={image.src} alt={image.alt} fill sizes="(max-width: 1023px) 32vw, 200px"
        className={styles.image} onError={() => setFailed(image.src)} /> : <Icon aria-hidden className={styles.fallbackIcon} />}
    </div>
    {kind && <span className={styles.kindTag} data-kind={kind.toLowerCase()}>{kind}</span>}
    <div className={styles.content}>
      <div className={styles.identity}>
        <h3 aria-label={title}>{name}</h3>
        {description && <p className={styles.specialities}>{description}</p>}
      </div>
      <div className={styles.booking}>{children}</div>
    </div>
  </li>;
}
