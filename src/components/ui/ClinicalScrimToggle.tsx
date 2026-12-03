"use client";

import { useClinicalScrim, type ScrimVersion } from "./ClinicalScrimPreview";
import styles from "./ClinicalScrimToggle.module.css";

const versions = [
  { id: "v1", label: "V1 white scrim" },
  { id: "v2", label: "V2 navy scrim" },
  { id: "v3", label: "V3 lighter navy scrim" },
] as const;

export default function ClinicalScrimToggle() {
  const active = useClinicalScrim();

  function select(version: ScrimVersion) {
    if (version === active) return;
    const url = new URL(window.location.href);
    url.searchParams.set("scrim", version);
    window.history.replaceState(null, "", url);
  }

  return (
    <div className={styles.toggle} role="group" aria-label="Hero scrim preview">
      {versions.map(({ id: version, label }) => (
        <button
          key={version}
          type="button"
          aria-pressed={version === active}
          aria-label={label}
          onClick={() => select(version)}
        >
          {version.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
