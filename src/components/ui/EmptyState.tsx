import React from "react";
import Image from "next/image";
import { EmptyStateVideo } from "./EmptyStateVideo";
import styles from "./EmptyState.module.css";

/**
 * EmptyState.
 *
 * Follows shadcn's Empty anatomy -- media, title, description, content --
 * but takes them as props rather than as five exported sub-components. The
 * reason is the CMS: every one of these slots is authored content, and a
 * flat prop object maps onto a content model directly, where a compound
 * component would have to be assembled in code per page.
 *
 * The media slot accepts an icon, an image or a video because "no results"
 * and "no appointments yet" want very different weights, and an illustrated
 * empty state is the one the marketing side will ask for.
 *
 * This is not a Skeleton. Skeleton means content is coming; EmptyState means
 * it is not. Showing a skeleton for an empty list is the most common version
 * of this mistake.
 */
export interface EmptyStateProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** A lucide icon. Smallest, quietest treatment. */
  icon?: React.ReactNode;
  /** An illustration. Takes precedence over `icon`. */
  image?: { src: string; alt: string; width?: number; height?: number };
  /** A looping illustration. Takes precedence over both. */
  video?: { src: string; poster?: string };
  /** Primary action. */
  action?: React.ReactNode;
  /** A quieter way out, beside the primary action. */
  secondaryAction?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  surface?: "light" | "dark";
  /** Draws a dashed container, for an empty region inside a populated page. */
  bordered?: boolean;
}

export function EmptyState({
  title,
  description,
  icon,
  image,
  video,
  action,
  secondaryAction,
  size = "md",
  surface = "light",
  bordered = false,
  className = "",
  ...props
}: EmptyStateProps) {
  const media = video ? (
    /* Decorative: the title carries the message. A looping illustration
       that announces itself is noise. Autoplay is decided on the client --
       see EmptyStateVideo for why that cannot be done in CSS. */
    <EmptyStateVideo
      className={styles.video}
      src={video.src}
      poster={video.poster}
    />
  ) : image ? (
    <Image
      className={styles.image}
      src={image.src}
      alt={image.alt}
      width={image.width ?? 240}
      height={image.height ?? 180}
      sizes="(max-width: 640px) 60vw, 240px"
    />
  ) : icon ? (
    <span className={styles.icon} aria-hidden="true">
      {icon}
    </span>
  ) : null;

  return (
    <div
      className={[
        styles.empty,
        styles[size],
        bordered ? styles.bordered : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      data-surface={surface}
      {...props}
    >
      {media && <div className={styles.media}>{media}</div>}
      <p className={styles.title}>{title}</p>
      {description && <p className={styles.description}>{description}</p>}
      {(action || secondaryAction) && (
        <div className={styles.actions}>
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
