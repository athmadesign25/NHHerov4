"use client";

import { useAboutReducedMotion } from "./useAboutReducedMotion";
import Image from "next/image";
import { Fragment, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from "react";
import { Pause, Play } from "lucide-react";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import { useMedalOrbit } from "./useMedalOrbit";
import { useInView } from "framer-motion";
import { ABOUT_HONOURS_ITEMS, type AboutHonourItem } from "@/data/aboutUsData";
import styles from "./AboutHonoursSection.module.css";

function FallingWords({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}><span className={styles.word} style={{ "--order": Math.min(i, 14) } as CSSProperties}>{word}</span>{" "}</Fragment>
  ));
}

type MedalItem = Pick<AboutHonourItem, "id" | "title" | "summary" | "unitLocation" | "badgeImage"> & { year?: string };

function MedalFace({ item }: { item: MedalItem }) {
  return (
    <div className={styles.medal}>
      <div className={styles.face} data-wordmark={!item.badgeImage}>
        {item.badgeImage ? (
          <Image src={item.badgeImage} alt=""
            width={280} height={280} sizes="(max-width: 768px) 36vw, 230px" className={styles.mark} />
        ) : (
          <div className={styles.stageMark} aria-hidden="true">
            <span>HIMSS AMAM</span><strong>6</strong><span>Stage</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AboutHonoursSection({ sectionRef, items, heading = "Honours and Recognition", centeredHeading = false }: {
  sectionRef?: RefObject<HTMLElement | null>; items?: MedalItem[]; heading?: string; centeredHeading?: boolean;
}) {
  const honours = items ?? ABOUT_HONOURS_ITEMS;
  const internalRef = useRef<HTMLElement>(null);
  const ref = sectionRef ?? internalRef;
  const tabs = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.22 });
  const reduced = useAboutReducedMotion();
  const [paused, setPaused] = useState(false);
  const { medals, index, select, running, setKeyboard } =
    useMedalOrbit(honours.length, tabs, visible && !paused, reduced);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, current: number) {
    const count = honours.length;
    const destinations: Record<string, number> = {
      ArrowLeft: (current + count - 1) % count, ArrowRight: (current + 1) % count,
      Home: 0, End: count - 1,
    };
    const next = destinations[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    tabs.current?.querySelectorAll('button')[next]?.focus({ preventScroll: true });
  }

  return (
    <section id="honours" ref={ref} data-single={honours.length === 1 || undefined} aria-labelledby="honours-title" data-nav-theme="light"
      data-visible={visible} data-running={running} className={styles.section}>
      <div className={styles.stage}>
        <div className={styles.inner}>
          {centeredHeading && (
            <h2 id="honours-title" className={`${styles.heading} ${styles.headingCentered}`}>
              {reduced ? heading : <TextSweepEffect words={[heading]} finalColor="var(--navy-900)" sweepMs={1200} />}
            </h2>
          )}
          <div className={styles.showcase}>
            <div className={styles.art} role="tablist" aria-label="Choose an award" ref={tabs} data-lenis-prevent-wheel
              onFocus={event => setKeyboard(event.target.matches(":focus-visible"))}
              onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboard(false); }}
              onTouchStart={event => {
                const point = event.touches[0];
                swiped.current = false;
                touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
              }}
              onTouchCancel={() => { touch.current = null; }}
              onTouchEnd={event => {
                if (!touch.current) return;
                const dx = event.changedTouches[0].clientX - touch.current.x;
                const dy = event.changedTouches[0].clientY - touch.current.y;
                touch.current = null;
                if (Math.abs(dx) < 36 || Math.abs(dx) <= Math.abs(dy)) return;
                swiped.current = true;
                select((index + honours.length - Math.sign(dx)) % honours.length);
              }}
              onClickCapture={event => {
                if (swiped.current && event.detail) { event.stopPropagation(); swiped.current = false; }
              }}>
              <div aria-hidden="true" className={styles.dust}>
                {Array.from({ length: 32 }, (_, k) => {
                  const angle = k * 2.4;
                  const radius = 31 + (k % 6) * 3;
                  return <i key={k} style={{
                    left: `${(50 + Math.cos(angle) * radius).toFixed(2)}%`, top: `${(50 + Math.sin(angle) * radius).toFixed(2)}%`,
                    "--phase": k % 9,
                  } as CSSProperties} />;
                })}
              </div>
              <div className={styles.orbit} role="presentation">
                {honours.map((item, i) => (
                  <button key={item.id} id={`medal-${item.id}`} className={styles.medalButton}
                    style={{
                      "--bearing": `${(medals[i].home - 1) * 360 / Math.max(1, honours.length - 1) - 90}deg`,
                      "--nh-exchange": `${medals[i].turns * 180}deg`,
                      "--spin-phase": `${i * 53}deg`,
                    } as CSSProperties}
                    data-slot={i === index ? 0 : medals[i].home} role="tab" type="button" aria-label={item.title} title={item.title}
                    aria-selected={i === index} aria-controls={`story-${item.id}`} tabIndex={i === index ? 0 : -1}
                    onClick={() => { setKeyboard(false); select(i); }} onKeyDown={event => handleKey(event, i)}>
                    <MedalFace item={item} />
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.details}>
              {!centeredHeading && (
                <h2 id="honours-title" className={styles.heading}>
                  {reduced ? heading : <TextSweepEffect words={[heading]} finalColor="var(--navy-900)" sweepMs={1200} />}
                </h2>
              )}
              <div className={styles.stories}>
                {honours.map((item, i) => (
                  <article key={item.id} id={`story-${item.id}`} role="tabpanel" aria-labelledby={`medal-${item.id}`}
                    aria-hidden={index !== i} className={styles.copy}>
                    <h3>{i === index && !reduced
                      ? <TextSweepEffect words={[item.title]} finalColor="var(--navy-900)" sweepMs={820} />
                      : item.title}</h3>
                    <p className={styles.summary}><FallingWords text={item.summary} /></p>
                    <p className={styles.credit}>{item.year && <><time>{item.year}</time> · </>}{item.unitLocation}</p>
                  </article>
                ))}
              </div>
              {!items && !reduced && <button type="button" className={styles.playback}
                onClick={() => setPaused(!paused)} aria-label={paused ? "Resume award animation" : "Pause award animation"}>
                {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
              </button>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
