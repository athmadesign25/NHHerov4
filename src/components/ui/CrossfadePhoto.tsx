"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import styles from "./CrossfadePhoto.module.css";

interface Props {
  src: string;
  alt?: string;
  prioritySrc?: string;
  sizes: string;
  className: string;
  style?: CSSProperties;
}

/** Retain the previous photograph while its replacement loads and fades in. */
export default function CrossfadePhoto({ src, alt = "", prioritySrc, sizes, className, style }: Props) {
  const [current, setCurrent] = useState(src);
  const [decoded, setDecoded] = useState("");
  const frames = current === src ? [current] : [current, src];

  return frames.map(frame => {
    const incoming = frame !== current;
    return (
      <Image
        key={frame}
        src={frame}
        alt={frame === src ? alt : ""}
        fill
        sizes={sizes}
        priority={frame === prioritySrc}
        loading={frame === prioritySrc ? undefined : "eager"}
        className={`${styles.photo} ${className}`}
        style={style}
        data-incoming={incoming || undefined}
        data-ready={(incoming && decoded === frame) || undefined}
        onLoad={incoming ? () => setDecoded(frame) : undefined}
        onAnimationEnd={incoming ? () => setCurrent(frame) : undefined}
      />
    );
  });
}
