"use client";

import Image from "next/image";
import { Play, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./Leadership.module.css";

const portrait = "/images/leadership/portraits/chairman.webp";

interface ChairmanFilm {
  src: string;
  title: string;
  buttonLabel: string;
  captionsSrc?: string;
}

export default function ChairmanPortrait({ film }: { film?: ChairmanFilm }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (playing) dialog.current?.showModal();
  }, [playing]);

  function open() {
    setFailed(false);
    setPlaying(true);
  }

  return (
    <div className={styles.chairmanPortrait}>
      <Image src={portrait} alt="Dr. Devi Prasad Shetty" fill sizes="(max-width: 768px) 90vw, 38vw" />
      {film && <>
        <button type="button" className={styles.filmTrigger} aria-haspopup="dialog" onClick={open}>
          <Play size={15} fill="currentColor" aria-hidden />{film.buttonLabel}
        </button>
        {playing && <dialog ref={dialog} className={styles.filmDialog} data-lenis-prevent aria-labelledby="chairman-film-title"
          onClose={() => setPlaying(false)}
          onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
          <div className={styles.filmStage}>
            <header>
              <h2 id="chairman-film-title">{film.title}</h2>
              <button type="button" className={styles.filmClose} aria-label="Close video" onClick={() => dialog.current?.close()}><X size={20} /></button>
            </header>
            <video src={film.src} aria-labelledby="chairman-film-title" poster={portrait}
              controls playsInline autoPlay onError={() => setFailed(true)}>
              {film.captionsSrc && <track kind="captions" src={film.captionsSrc} srcLang="en" label="English" default />}
            </video>
            {failed && <p role="alert">The video couldn’t play. <a href={film.src}>Open video file</a></p>}
          </div>
        </dialog>}
      </>}
    </div>
  );
}
