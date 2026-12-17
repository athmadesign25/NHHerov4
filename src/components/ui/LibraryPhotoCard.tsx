import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { CardTitleText } from "./CardTitleText";
import styles from "./LibraryPhotoCard.module.css";

type CardAction = { label: string; icon?: ReactNode } & (
  | { href: string; documentLink?: boolean; external?: boolean; onActivate?: never }
  | { href?: never; onActivate: () => void; opensDialog?: boolean }
);

interface LibraryPhotoCardProps {
  title: string;
  category: ReactNode;
  image: string;
  imageAlt?: string;
  description?: string;
  metadata: ReactNode;
  showMobileMetadata?: boolean;
  badge?: ReactNode;
  badgeColor?: string;
  primary: CardAction;
  secondary?: readonly CardAction[];
  heading?: "h2" | "h3";
  placement?: "grid" | "rail" | "compact";
  sizes?: string;
}

function ActionControl({ action, className, label, children }: {
  action: CardAction;
  className: string;
  label?: string;
  children: ReactNode;
}) {
  if (action.href !== undefined) {
    if (action.external) {
      return <a href={action.href} target="_blank" rel="noopener noreferrer" className={className} aria-label={label}>{children}</a>;
    }
    if (action.documentLink) {
      return <a href={action.href} className={className} aria-label={label}>{children}</a>;
    }
    return <Link href={action.href} className={className} aria-label={label}>{children}</Link>;
  }
  return (
    <button type="button" className={className} aria-label={label}
      aria-haspopup={action.opensDialog ? "dialog" : undefined} onClick={action.onActivate}>
      {children}
    </button>
  );
}

export function CardAuthor({ name, avatar }: { name: string; avatar?: string }) {
  const words = name.replace(/^Dr\.\s*/i, "").trim().split(/\s+/);
  const initials = name.toLowerCase().includes("narayana health") ? "NH"
    : words.length > 1 ? (words[0][0] + words[1][0]).toUpperCase() : name.slice(0, 2).toUpperCase();
  return (
    <span className={styles.author}>
      <span className={styles.avatar} aria-hidden="true">
        {avatar ? <Image src={avatar} alt="" width={24} height={24} /> : initials}
      </span>
      {name}
    </span>
  );
}

export default function LibraryPhotoCard({
  title, category, image, imageAlt = "", description, metadata, badge, badgeColor, primary, secondary,
  heading: Heading = "h3", placement = "grid", sizes, showMobileMetadata,
}: LibraryPhotoCardProps) {
  const imageSizes = sizes ?? (placement === "rail"
    ? "(max-width: 640px) 82vw, (max-width: 1100px) 340px, 380px"
    : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw");

  return (
    <article className={styles.card} data-compact={placement === "compact" || undefined} data-mobile-metadata={showMobileMetadata || undefined}>
      <Image
        className={styles.photo}
        src={image}
        alt={imageAlt}
        fill
        sizes={imageSizes}
        loading={placement === "rail" ? "eager" : undefined}
      />
      <div className={styles.scrim} aria-hidden="true" />
      {badge && <span
        className={badgeColor ? `${styles.badge} ${styles.tintedBadge}` : styles.badge}
        style={badgeColor ? { "--badge-color": badgeColor } as CSSProperties : undefined}
      >{badge}</span>}
      <div className={styles.content}>
        <div className={styles.category}>{category}</div>
        <Heading className={styles.heading}>
          <ActionControl action={primary} className={styles.titleAction}>
            <span className={styles.title} title={title}><CardTitleText title={title} /></span>
          </ActionControl>
        </Heading>
        {description && (
          <div className={styles.reveal}><div>
            <p className={styles.description}>{description}</p>
          </div></div>
        )}
        <div className={styles.footer}>
          <div className={styles.metadata}>{metadata}</div>
          <div className={styles.actions}>
            {secondary?.map(action => (
              <ActionControl key={action.label} action={action} className={styles.secondary} label={`${action.label} — ${title}`}>
                {action.icon}{action.label}
              </ActionControl>
            ))}
            <ActionControl action={primary} className={placement === "compact" ? styles.compactAction : styles.primary} label={`${primary.label} — ${title}`}>
              {primary.icon}{primary.label}
            </ActionControl>
          </div>
        </div>
      </div>
    </article>
  );
}
