import Link from "next/link";
import styles from "./DetailHeroLink.module.css";

export default function DetailHeroLink({ href, children }: { href: string; children: string }) {
  return <Link href={href} className={styles.heroButton}>{children}</Link>;
}
