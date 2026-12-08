"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { webSeries } from "./webSeries";
import styles from "./WebSeries.module.css";

interface Props {
  index: number;
  onSelect: (index: number) => void;
  onClose: () => void;
}

export default function WebSeriesPlayer({ index, onSelect, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const preview = webSeries.previews[index];

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  function dismiss() {
    dialog.current?.close();
    onClose();
  }

  return (
    <dialog ref={dialog} aria-labelledby="web-series-player-title" className={styles.player} data-lenis-prevent
      onCancel={event => { event.preventDefault(); dismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className={styles.playerBody}>
        <header className={styles.playerHeader}>
          <div>
            <p className={styles.playerMeta}>{webSeries.title} · Preview {index + 1} of {webSeries.previews.length}</p>
            <h3 id="web-series-player-title">{preview.title}</h3>
          </div>
          <button type="button" className={styles.close} onClick={dismiss} aria-label="Close player"><X size={20} aria-hidden /></button>
        </header>
        <video key={preview.src} className={styles.video} controls playsInline autoPlay preload="metadata"
          src={preview.src} poster={preview.poster} aria-label={preview.title}
          onError={() => setFailedSource(preview.src)} onLoadedData={() => setFailedSource(null)} />
        {failedSource === preview.src && <p className={styles.playerMeta} role="alert">
          This preview could not play. <a href={preview.src}>Open the video file</a>
        </p>}
        {index + 1 < webSeries.previews.length && <button type="button" className={styles.next} onClick={() => onSelect(index + 1)}>
          Next preview <ArrowRight size={16} aria-hidden />
        </button>}
      </div>
    </dialog>
  );
}
