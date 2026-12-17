"use client";

import { useState } from "react";
import Image from "next/image";
import { User } from "lucide-react";
import { personInitials } from "../personInitials";
import styles from "./MemberAvatar.module.css";

export default function MemberAvatar({ src, name, size = 32, className, colorfulInitials = false, revealOnLoad = false }: { src?: string; name?: string; size?: number; className: string; colorfulInitials?: boolean; revealOnLoad?: boolean }) {
  const [failed, setFailed] = useState<string>();
  const [loaded, setLoaded] = useState<string>();
  const initials = personInitials(name);
  // Shared name-based palette keeps each member consistent across navigation and booking.
  const tones = [styles.green, styles.teal, styles.violet, styles.amber, styles.rose];
  const hash = Array.from((name ?? "").trim().toLowerCase()).reduce((value, char) => (value * 31 + (char.codePointAt(0) ?? 0)) >>> 0, 0);
  const tone = colorfulInitials ? `${styles.colorful} ${tones[hash % tones.length]}` : "";
  return src && failed !== src
    ? <Image src={src} alt="" width={size} height={size} sizes={`${size}px`} unoptimized={src.startsWith("https://i.pravatar.cc/")}
        className={className} loading={revealOnLoad ? "eager" : undefined} data-image-pending={revealOnLoad && loaded !== src || undefined}
        onLoad={revealOnLoad ? () => setLoaded(src) : undefined} onError={() => setFailed(src)} />
    : <span className={`${className} ${styles.monogram} ${tone}`} data-size={size} aria-hidden="true">{initials || <User size={16} aria-hidden />}</span>;
}
