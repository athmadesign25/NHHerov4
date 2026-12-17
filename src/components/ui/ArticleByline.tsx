import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./ArticleByline.module.css";

export interface ArticleAuthor {
  name: string;
  role?: string;
  avatar?: string;
  href?: string;
}

export function authorInitials(name: string) {
  return name.replace(/^Dr\.?\s+/i, "").split(",")[0].trim().split(/\s+/)
    .slice(0, 2).map(part => part[0]).join("").toUpperCase();
}

interface Props {
  author?: ArticleAuthor;
  children?: ReactNode;
  timing?: { published: string; label: string; minutes: number };
}

export default function ArticleByline({ author, children, timing }: Props) {
  return (
    <div className={styles.byline}>
      {author && (
        <div className={styles.author}>
          <span className={styles.avatar} aria-hidden="true">
            {author.avatar
              ? <Image src={author.avatar} alt="" fill sizes="42px" />
              : authorInitials(author.name)}
          </span>
          <span className={styles.identity}>
            <strong>{author.href ? <Link href={author.href}>{author.name}</Link> : author.name}</strong>
            {author.role && <span className={styles.role}>{author.role}</span>}
          </span>
        </div>
      )}
      {children}
      {timing && (
        <span className={styles.timing}>
          <time dateTime={timing.published} aria-label={`Published ${timing.label}`}>{timing.label}</time>
          <span>{timing.minutes} min read</span>
        </span>
      )}
    </div>
  );
}
