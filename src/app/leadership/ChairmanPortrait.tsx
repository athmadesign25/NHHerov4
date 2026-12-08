"use client";

import Image from "next/image";
import { Play, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./Leadership.module.css";

const portrait = "/images/leadership/portraits/chairman.webp";

interface ChairmanFilm {
  title: string;
  buttonLabel: string;
}

export default function ChairmanPortrait({ film }: { film?: ChairmanFilm }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [openModal, setOpenModal] = useState(false);

  useEffect(() => {
    if (openModal) dialog.current?.showModal();
  }, [openModal]);

  return (
    <div className={styles.chairmanPortrait}>
      <Image src={portrait} alt="Dr. Devi Prasad Shetty" fill sizes="(max-width: 768px) 90vw, 38vw" />
      {film && <>
        <button type="button" className={styles.filmTrigger} aria-haspopup="dialog" onClick={() => setOpenModal(true)}>
          <Play size={15} fill="currentColor" aria-hidden />{film.buttonLabel}
        </button>
        {openModal && <dialog ref={dialog} className={styles.filmDialog} data-lenis-prevent aria-labelledby="chairman-film-title"
          onClose={() => setOpenModal(false)}
          onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
          <div className={styles.filmStage}>
            <header data-booking-header="modal">
              <h2 id="chairman-film-title">{film.title}</h2>
              <button type="button" className={styles.filmClose} aria-label="Close film" onClick={() => dialog.current?.close()}><X size={20} aria-hidden /></button>
            </header>
            <div className={styles.filmPlaceholder}>
              <Image src={portrait} alt="Dr. Devi Prasad Shetty" width={640} height={420} className={styles.filmPlaceholderImg} />
              <div className={styles.filmPlaceholderCaption}>
                <span className={styles.filmPlaceholderBadge}><Play size={14} fill="currentColor" aria-hidden /> Video placeholder</span>
                <p>Chairman’s message video will be added here shortly.</p>
              </div>
            </div>
          </div>
        </dialog>}
      </>}
    </div>
  );
}
