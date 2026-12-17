"use client";

import { useEffect, useRef, useState } from "react";
import { Captions, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import type { StoryVideo } from "@/data/patientStories";
import hero from "@/components/ui/DetailHeroLink.module.css";
import captions from "@/components/sections/patient-stories/PatientStories.module.css";
import styles from "./StoryPlayer.module.css";

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function StoryCaption({ cues, time, duration }: { cues: StoryVideo["captions"]; time: number; duration: number }) {
  const index = cues.findLastIndex(([start]) => start <= time);
  if (index < 0) return null;
  const [start, line] = cues[index];
  const end = cues[index + 1]?.[0] ?? duration;
  const words = line.split(" ");
  const active = Math.floor((time - start) / (end - start) * words.length);
  return (
    <div className={styles.caption}>
      <div className={captions.captionBox}>
        {words.map((word, i) => <span key={i} data-spoken={i <= active}>{word}{" "}</span>)}
      </div>
    </div>
  );
}

export default function StoryPlayer({ film, title, silent }: { film: StoryVideo; title: string; silent: boolean }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [muted, setMuted] = useState(silent);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = stage.current;
    function onFullscreenChange() {
      if (!document.fullscreenElement && dialog.current?.open) dialog.current.close();
    }
    element?.addEventListener("fullscreenchange", onFullscreenChange);
    return () => element?.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  function start() {
    const player = video.current;
    if (!player) return;
    setFailed(false);
    void player.play().catch(error => {
      if (error.name !== "AbortError") setFailed(true);
    });
  }

  function open() {
    dialog.current?.showModal();
    stage.current?.focus({ preventScroll: true });
    // The full-viewport dialog also works on browsers without element fullscreen.
    void stage.current?.requestFullscreen?.().catch(() => {});
    if (video.current) video.current.currentTime = 0;
    setTime(0);
    setShowCaptions(true);
    start();
  }

  async function stop() {
    video.current?.pause();
    setStarted(false);
    if (document.fullscreenElement === stage.current) await document.exitFullscreen().catch(() => {});
    if (!dialog.current?.open) trigger.current?.focus({ preventScroll: true });
  }

  function toggle() {
    if (video.current?.paused) start();
    else video.current?.pause();
  }

  return (
    <>
      <button ref={trigger} type="button" className={hero.heroButton} onClick={open} aria-haspopup="dialog">
        <Play size={18} fill="currentColor" aria-hidden="true" />Play video
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-label={title} onClose={stop} data-lenis-prevent
        onKeyDown={event => {
          if (event.key === "Escape") dialog.current?.close();
          if (event.code === "Space" && event.target === stage.current) {
            event.preventDefault();
            toggle();
          }
        }}>
        <div className={styles.stage} ref={stage} tabIndex={-1}>
          <video aria-label={title} ref={video} src={film.src} playsInline preload="none" muted={muted}
            onLoadedMetadata={event => setDuration(event.currentTarget.duration)}
            onTimeUpdate={event => setTime(event.currentTarget.currentTime)}
            onPlaying={() => { setStarted(true); setPlaying(true); }}
            onPause={() => setPlaying(false)} onEnded={() => dialog.current?.close()}
            onClick={toggle} />
          <button className={styles.close} aria-label="Close video" onClick={() => dialog.current?.close()}>
            <X aria-hidden="true" />
          </button>
          {failed && <p role="alert">Video unavailable. You can read the transcript below the film.</p>}
          {started && (
            <div className={styles.bottom}>
              {showCaptions && <StoryCaption cues={film.captions} time={time} duration={duration} />}
              <div className={styles.controls}>
                <button type="button" aria-label={playing ? "Pause video" : "Play video"} onClick={toggle}>
                  {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                </button>
                <span role="timer">{clock(time)} / {clock(Math.round(duration))}</span>
                <input aria-label="Video position" type="range" min={0} max={duration} step="0.1" value={time}
                  aria-valuetext={`${clock(time)} of ${clock(Math.round(duration))}`}
                  onChange={event => {
                    if (video.current) video.current.currentTime = event.target.valueAsNumber;
                    setTime(event.target.valueAsNumber);
                  }} />
                {!silent && <button aria-label={muted ? "Unmute video" : "Mute video"} onClick={() => setMuted(!muted)}>
                  {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
                </button>}
                <button aria-label="Captions" aria-pressed={showCaptions} onClick={() => setShowCaptions(!showCaptions)}>
                  <Captions aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
