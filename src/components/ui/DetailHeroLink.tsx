import Link from "next/link";
import styles from "./DetailHeroLink.module.css";

type DetailHeroLinkProps =
  | { href: string; onClick?: never; children: string }
  | { href?: never; onClick: () => void; children: string };

export default function DetailHeroLink({ href, onClick, children }: DetailHeroLinkProps) {
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={styles.heroButton}>
        {children}
      </button>
    );
  }
  return <Link href={href} className={styles.heroButton}>{children}</Link>;
}
