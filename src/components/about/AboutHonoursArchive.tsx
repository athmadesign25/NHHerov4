"use client";

import type { KeyboardEvent } from "react";
import Image from "next/image";
import { Orbit } from "lucide-react";
import { ABOUT_HONOURS_ARCHIVE as archive } from "@/data/aboutUsData";
import AboutHonourMedal from "./AboutHonourMedal";
import styles from "./AboutHonoursArchive.module.css";

const views = [null, ...archive.map(({ year }) => year)];

export default function AboutHonoursArchive({ activeYear, onChange }: {
  activeYear: string | null;
  onChange: (year: string | null) => void;
}) {
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const destinations: Record<string, number> = {
      ArrowLeft: (index + views.length - 1) % views.length,
      ArrowRight: (index + 1) % views.length,
      Home: 0,
      End: views.length - 1,
    };
    const next = destinations[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onChange(views[next]);
    event.currentTarget.parentElement?.querySelectorAll("button")[next].focus();
  }

  return (
    <>
      <div className={styles.tabs} role="tablist" aria-label="Honours by year">
        {views.map((year, index) => {
          const label = year ?? "Highlights";
          return (
            <button key={label} id={`honours-tab-${label}`} type="button" role="tab"
              aria-controls={`honours-panel-${label}`} aria-selected={year === activeYear}
              tabIndex={year === activeYear ? 0 : -1}
              onClick={() => onChange(year)} onKeyDown={event => navigate(event, index)}>
              {year === null && <Orbit aria-hidden="true" />}
              {label}
            </button>
          );
        })}
      </div>
      {archive.map(({ year, entries }) => (
        <div key={year} id={`honours-panel-${year}`} role="tabpanel" aria-labelledby={`honours-tab-${year}`}
          inert={activeYear !== year} className={styles.year} tabIndex={0}
          data-featured={entries.length <= 2 || undefined}
          onWheel={event => {
            // Let a scrollable list handle the wheel before the page's Lenis listener.
            const panel = event.currentTarget;
            if (panel.scrollHeight > panel.clientHeight) event.stopPropagation();
          }}>
          {entries.map(({ title, summary, artwork }) => (
            <article key={title} className={styles.entry}>
              <div className={styles.artwork}>
                {artwork === "himss-amam-6" ? <AboutHonourMedal /> : (
                  <Image src={artwork} alt="" fill loading="lazy"
                    sizes={entries.length <= 2 ? "(min-width: 768px) 144px, 80px" : "(min-width: 1024px) 80px, 56px"} />
                )}
              </div>
              <h3>{title}</h3>
              <p>{summary}</p>
            </article>
          ))}
        </div>
      ))}
    </>
  );
}
