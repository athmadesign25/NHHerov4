"use client";

import type { ReactNode } from "react";
import TextSweepEffect from "./TextSweepEffect";
import styles from "./DetailReadingHero.module.css";

interface Props {
  title: string;
  titleId: string;
  introduction?: string;
  byline?: ReactNode;
}

export default function DetailHeroCopy({ title, titleId, introduction, byline }: Props) {
  return (
    <>
      <h1 id={titleId} className={styles.title}>
        <TextSweepEffect key={title} words={[title]} sweepMs={1200} delayMs={80} finalColor="var(--dyn-heading, var(--white))" />
      </h1>
      {byline}
      {introduction && <p className={styles.introduction}>{introduction}</p>}
    </>
  );
}
