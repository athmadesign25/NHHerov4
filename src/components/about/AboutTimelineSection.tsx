"use client";

import { useRef, type KeyboardEvent } from "react";
import { motion, useInView, useTransform } from "framer-motion";
import { Mouse, Pointer } from "lucide-react";
import { ABOUT_TIMELINE_MILESTONES as milestones } from "@/data/aboutUsData";
import RailScrollButton from "@/components/ui/RailScrollButton";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import TimelineBackdrop from "./TimelineBackdrop";
import TimelineYear from "./TimelineYear";
import { useTimelineDial } from "./useTimelineDial";
import styles from "./AboutTimelineSection.module.css";

export default function AboutTimelineSection() {
  const scene = useRef<HTMLElement>(null);
  const { viewport, track, position, index, reduced, setKeyboardFocus, select,
    onScroll, onPointerDown, onPointerMove, endDrag, dragged } =
    useTimelineDial(milestones.length);
  const nearby = useInView(scene, { margin: "75% 0px" });
  const dialInView = useInView(viewport, { amount: 0.45, once: true });
  const hintOpacity = useTransform(position, [0, 0.35], [1, 0]);
  const story = milestones[index];
  const atEnd = index === milestones.length - 1;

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
      <div className={styles.content}
        onFocus={event => setKeyboardFocus(event.target.matches(":focus-visible"))}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false); }}>
        <div className={styles.dial}>
          <RailScrollButton placement="top" direction="previous" className={styles.step}
            aria-label="Previous milestone" aria-controls="timeline-story"
            disabled={index === 0} onClick={() => select(index - 1)} />
          <svg className={styles.curve} viewBox="0 0 40 400" preserveAspectRatio="none" aria-hidden="true">
            <path d="M36 0 V105 C36 163 5 171 5 200 S36 237 36 295 V400" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className={styles.needle} aria-hidden="true" />
          <motion.span className={styles.hint} style={{ opacity: hintOpacity }} aria-hidden="true"
            data-in-view={dialInView && !reduced}>
            <span className={styles.scrollHint}><Mouse />Scroll to explore</span>
            <span className={styles.swipeHint}><Pointer />Swipe up</span>
          </motion.span>
          <RailScrollButton placement="top" direction="next" className={styles.step}
            aria-label="Next milestone" aria-controls="timeline-story"
            disabled={atEnd} onClick={() => select(index + 1)} />
        </div>
        <div ref={viewport} className={styles.viewport} data-lenis-prevent onScroll={onScroll} onScrollEnd={settleFocus}>
          <div ref={track} role="tablist" aria-label="Milestone year" aria-orientation="vertical"
            className={styles.track}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag}
            onClickCapture={event => { if (dragged.current && event.detail > 0) event.stopPropagation(); }}>
            {milestones.map((item, i) => (
              <TimelineYear key={item.year} year={item.year} index={i} active={i === index} position={position}
                onSelect={() => select(i)} onKeyDown={event => handleKey(event, i)} />
            ))}
          </div>
          <div className={styles.storyFrame}>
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
        </div>
      </div>
    </section>
  );
}
