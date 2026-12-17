import type { ReactNode } from "react";
import styles from "./ProfilePage.module.css";

export default function ProfileChapter({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id} className={`${styles.chapter} ${styles.readingChapter}`} aria-labelledby={`${id}-heading`}>
    <header className={styles.chapterHeading}><h2 id={`${id}-heading`}>{title}</h2></header>
    {children}
  </section>;
}
