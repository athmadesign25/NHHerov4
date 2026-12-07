"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import type { Leader } from "./leaders";
import styles from "./Leadership.module.css";

export default function LeaderProfile({ person, onDismiss }: { person: Leader; onDismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  function close() {
    dialog.current?.close();
    onDismiss();
  }

  return (
    <dialog className={styles.dialog} ref={dialog} data-lenis-prevent aria-labelledby="profile-name"
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <article>
        <header className={styles.profileHeader}>
          <div className={styles.profilePhoto}><Image src={`/images/leadership/portraits/${person.id}.webp`} alt="" fill sizes="(max-width: 640px) calc(100vw - 32px), 276px" /></div>
          <div className={styles.profileHeading}>
            <p className={styles.role}>{person.role}</p>
            <h2 id="profile-name">{person.name}</h2>
            <p className={styles.focus}>{person.focus}</p>
          </div>
          <button type="button" autoFocus className={styles.close} data-booking-corner aria-label="Close profile" onClick={close}><X size={20} aria-hidden /></button>
        </header>
        <div className={styles.reading}>
          <h3>Biography</h3>
          {person.biography.map(text => <p key={text}>{text}</p>)}
          {person.quote && <blockquote>“{person.quote}” <cite>— {person.name}</cite></blockquote>}
          <h3>Career highlights</h3>
          <ul>{person.highlights.map(text => <li key={text}>{text}</li>)}</ul>
        </div>
      </article>
    </dialog>
  );
}
