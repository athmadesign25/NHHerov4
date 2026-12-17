"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import TextSweepEffect from "./TextSweepEffect";
import styles from "./DetailReadingHero.module.css";

interface Props {
  title: string;
  titleId: string;
  introduction?: string;
  byline?: ReactNode;
  /** Makes the title a plain link (used for rotating featured stories). */
  titleHref?: string;
}

export default function DetailHeroCopy({ title, titleId, introduction, byline, titleHref }: Props) {
  const reduced = usePrefersReducedMotion();
  const headline = reduced ? title : (
    <TextSweepEffect key={title} words={[title]} sweepMs={1200} delayMs={80} finalColor="var(--dyn-heading, var(--white))" />
  );
  return (
    <>
      <h1 id={titleId} className={styles.title}>
        {titleHref ? <Link href={titleHref}>{title}</Link> : headline}
      </h1>
      {byline}
      {introduction && <p className={styles.introduction}>{introduction}</p>}
    </>
  );
}
