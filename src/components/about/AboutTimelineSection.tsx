"use client";

import { useRef, type KeyboardEvent } from "react";
import { useInView } from "framer-motion";
import { ABOUT_TIMELINE_MILESTONES as milestones } from "@/data/aboutUsData";
import TextSweepEffect from "@/features/clinical-library/components/ui/TextSweepEffect";
import TimelineBackdrop from "./TimelineBackdrop";
import TimelineYear from "./TimelineYear";
import { useTimelineDial } from "./useTimelineDial";
import styles from "./AboutTimelineSection.module.css";

export default function AboutTimelineSection() {
  const scene = useRef<HTMLElement>(null);
  const { track, position, index, reduced, select, onScroll, onPointerDown, onPointerMove, endDrag, dragged } =
    useTimelineDial(milestones.length);
  const nearby = useInView(scene, { margin: "75% 0px" });
  const story = milestones[index];

  function settleFocus() {
    const el = track.current;
    if (el?.contains(document.activeElement)) {
      (el.children[Math.round(position.get())] as HTMLButtonElement)?.focus({ preventScroll: true });
    }
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, current: number) {
    const last = milestones.length - 1;
    const destinations: Record<string, number> = {
      ArrowUp: Math.max(0, current - 1),
      ArrowDown: Math.min(last, current + 1),
      Home: 0, End: last,
    };
    const next = destinations[event.key];
    if (next === undefined) return;
    event.preventDefault();
    (track.current?.children[next] as HTMLButtonElement | undefined)?.focus({ preventScroll: true });
    select(next);
  }

  return (
    <section ref={scene} id="timeline" className={styles.scene}
      data-nav-theme="light" aria-label="Narayana Health through the years">
      <TimelineBackdrop index={index} nearby={nearby} reduced={Boolean(reduced)} />
      <div className={styles.content}>
        <div className={styles.dial}>
          <div ref={track} role="tablist" aria-label="Milestone year" aria-orientation="vertical"
            className={styles.track} data-lenis-prevent onScroll={onScroll} onScrollEnd={settleFocus}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag}
            onClickCapture={event => { if (dragged.current && event.detail > 0) event.stopPropagation(); }}>
            {milestones.map((item, i) => (
              <TimelineYear key={item.year} year={item.year} index={i} active={i === index} position={position}
                onSelect={() => select(i)} onKeyDown={event => handleKey(event, i)} />
            ))}
          </div>
          <svg className={styles.curve} viewBox="0 0 40 400" preserveAspectRatio="none" aria-hidden="true">
            <path d="M36 0 V105 C36 163 5 171 5 200 S36 237 36 295 V400" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className={styles.needle} aria-hidden="true" />
        </div>
        <div id="timeline-story" className={styles.story} role="tabpanel" aria-labelledby={`timeline-${story.year}`} tabIndex={0}>
          {milestones.map((item, i) => (
            <div key={item.year} aria-hidden={i !== index} className={styles.storyCopy}>
              <h2>{i === index && !reduced
                ? <TextSweepEffect words={[item.headline]} finalColor="var(--navy-900)" sweepMs={800} />
                : item.headline}</h2>
              {item.description && <p>{item.description}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
