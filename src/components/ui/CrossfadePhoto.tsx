"use client";

import Image from "next/image";
import ResponsiveHeroPhoto from "./ResponsiveHeroPhoto";
import { useState, type CSSProperties } from "react";
import styles from "./CrossfadePhoto.module.css";

interface Props {
  src: string;
  mobileSrc?: string;
  alt?: string;
  prioritySrc?: string;
  sizes: string;
  className: string;
  style?: CSSProperties;
}

/** Retain the previous photograph while its replacement loads and fades in. */
export default function CrossfadePhoto({ src, mobileSrc, alt = "", prioritySrc, sizes, className, style }: Props) {
  const [current, setCurrent] = useState({ src, mobileSrc });
  const [decoded, setDecoded] = useState("");
  const frames = current.src === src ? [{ src, mobileSrc }] : [current, { src, mobileSrc }];

  return frames.map(frame => {
    const incoming = frame.src !== current.src;
    const priority = frame.src === prioritySrc;
    const props = {
      src: frame.src,
      alt: frame.src === src ? alt : "",
      sizes,
      style,
      priority,
      loading: priority ? undefined : "eager" as const,
      className: `${styles.photo} ${className}`,
      "data-incoming": incoming || undefined,
      "data-ready": (incoming && decoded === frame.src) || undefined,
      onLoad: incoming ? () => setDecoded(frame.src) : undefined,
      onAnimationEnd: incoming ? () => setCurrent(frame) : undefined,
    };
    return frame.mobileSrc
      ? <ResponsiveHeroPhoto key={frame.src} {...props} mobileSrc={frame.mobileSrc} />
      : <Image key={frame.src} {...props} alt={props.alt} fill />;
  });
}
