"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Captions, Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import type { StoryVideo } from "@/data/patientStories";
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

interface PlayerProps {
  film?: StoryVideo;
  poster: string;
  title: string;
  silent: boolean;
}

export default function StoryPlayer({ film, poster, title, silent }: PlayerProps) {
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [muted, setMuted] = useState(silent);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);

  const [fullscreen, setFullscreen] = useState(false);
  const [canExpand, setCanExpand] = useState(false);

  useEffect(() => {
    setCanExpand(document.fullscreenEnabled);
    function syncFullscreen() {
      setFullscreen(document.fullscreenElement === stage.current);
    }
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  function toggle() {
    const player = video.current;
    if (!player) return;
    if (!player.paused) return player.pause();
    void player.play().catch(error => {
      if (error.name !== "AbortError") setFailed(true);
    });
  }

  function toggleFullscreen() {
    if (fullscreen) void document.exitFullscreen().catch(() => {});
    else void stage.current?.requestFullscreen().catch(() => setCanExpand(false));
  }

  return (
    <div className={styles.stage} ref={stage}>
      {(!started || failed) && <Image src={poster} alt={film && !failed ? "" : title} fill
        sizes="(max-width: 1024px) 94vw, (max-width: 1440px) 50vw, 900px" />}
      {film && !failed && <>
        <video aria-label={title} ref={video} src={film.src} playsInline preload="none" muted={muted}
          onLoadedMetadata={event => setDuration(event.currentTarget.duration)}
          onTimeUpdate={event => setTime(event.currentTarget.currentTime)}
          onPlaying={() => { setStarted(true); setPlaying(true); }}
          onPause={() => setPlaying(false)} onError={() => setFailed(true)}
          onClick={toggle} />
        <div className={started ? styles.bottom : styles.start}>
          {started && showCaptions && <StoryCaption cues={film.captions} time={time} duration={duration} />}
          <div className={styles.controls}>
            <button type="button" aria-label={playing ? "Pause video" : "Play video"} onClick={toggle}>
              {playing ? <Pause aria-hidden="true" /> : <Play fill="currentColor" aria-hidden="true" />}
            </button>
            {started && <>
              <span role="timer">{clock(time)} / {clock(Math.round(duration))}</span>
              <input aria-label="Video position" type="range" min={0} max={duration} step="0.1" value={time}
                aria-valuetext={`${clock(time)} of ${clock(Math.round(duration))}`}
                onChange={event => {
                  if (video.current) video.current.currentTime = event.target.valueAsNumber;
                  setTime(event.target.valueAsNumber);
                }} />
              {!silent && <button type="button" aria-label={muted ? "Unmute video" : "Mute video"} onClick={() => setMuted(!muted)}>
                {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
              </button>}
              {!!film.captions.length && <button type="button" aria-label="Captions" aria-pressed={showCaptions} onClick={() => setShowCaptions(!showCaptions)}>
                <Captions aria-hidden="true" />
              </button>}
            </>}
          </div>
        </div>
      </>}
      {failed && <p role="alert">Video unavailable. You can continue reading below.</p>}
      {canExpand && started && (!failed || fullscreen) &&
        <button type="button" className={styles.expand} onClick={toggleFullscreen}
          aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}>
          {fullscreen ? <Minimize aria-hidden="true" /> : <Maximize aria-hidden="true" />}
        </button>}
    </div>
  );
}
