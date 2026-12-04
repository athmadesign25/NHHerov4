"use client";

import { scrimVersions, usePreviewScrim } from "./ClinicalScrimPreview";
import styles from "./ClinicalScrimToggle.module.css";

export default function ClinicalScrimToggle() {
  const active = usePreviewScrim();
  if (!active) return null;

  function select(version: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("scrim", version);
    window.history.replaceState(null, "", url);
  }

  return (
    <div className={styles.toggle} role="group" aria-label="Hero scrim preview">
      {Object.entries(scrimVersions).map(([id, description]) => (
        <button key={id} type="button" aria-pressed={active === id}
          aria-label={`${id.toUpperCase()} ${description}`} onClick={() => select(id)}>
          {id.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
