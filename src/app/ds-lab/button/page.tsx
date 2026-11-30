"use client";

/**
 * Button proof sheet.
 *
 * Laid out as the grid the component actually is: emphasis down, surface
 * across. Seeing it this way is what makes "inverse" and "glass" read as
 * cells rather than variants -- and makes it obvious why there is no
 * light-mode glass.
 */

import React from "react";
import { Button } from "@/components/ui/Button";
import type { ButtonEmphasis, ButtonSurface, ButtonSize } from "@/components/ui/Button";
import { LabNav } from "../LabNav";

const EMPHASIS: ButtonEmphasis[] = ["primary", "secondary", "tertiary"];
const SURFACES: ButtonSurface[] = ["light", "dark", "media"];
const SIZES: ButtonSize[] = ["xs", "sm", "md", "lg"];

const PHOTO =
  "linear-gradient(120deg, #1b3a5c 0%, #2f6f8f 38%, #8a5a3b 72%, #3b2a2a 100%)";

function ground(s: ButtonSurface): React.CSSProperties {
  if (s === "light") return { background: "var(--color-bg-alt)" };
  if (s === "dark") return { background: "var(--navy-900)" };
  return { backgroundImage: PHOTO, backgroundSize: "cover" };
}

const label = {
  fontSize: "var(--font-size-xs)",
  letterSpacing: "0.08em",
  textTransform: "uppercase" as const,
  color: "var(--color-text-muted)",
  fontWeight: 600,
};

export default function ButtonLab() {
  return (
    <main style={{ padding: "calc(var(--nav-height) + var(--space-48)) var(--space-24) var(--space-48)", maxWidth: 1180, margin: "0 auto" }}>
      <LabNav current="/ds-lab/button" />
      <h1 style={{ fontSize: "var(--font-size-3xl)", lineHeight: "var(--leading-tight)", color: "var(--color-text)" }}>
        Button
      </h1>
      <p style={{ color: "var(--color-text-secondary)", maxWidth: "66ch" }}>
        Two axes. <strong>Emphasis</strong> is how much the action matters;{" "}
        <strong>surface</strong> is what it sits on. You never choose a fill —
        it follows from the pair. Note that secondary on <em>media</em> is the
        translucent treatment, and that the same cell on <em>light</em> is just
        a tonal fill, because a blur has nothing to refract over flat colour.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "88px repeat(3, 1fr)",
                    gap: "var(--space-12)", alignItems: "center", marginTop: "var(--space-40)" }}>
        <span />
        {SURFACES.map((s) => <span key={s} style={label}>{s}</span>)}

        {EMPHASIS.map((e) => (
          <React.Fragment key={e}>
            <span style={label}>{e}</span>
            {SURFACES.map((s) => (
              <div key={s} style={{ ...ground(s), padding: "var(--space-20)",
                                    borderRadius: "var(--radius-lg)", display: "flex",
                                    gap: "var(--space-12)", flexWrap: "wrap", alignItems: "center" }}>
                <Button emphasis={e} surface={s}>Action</Button>
                <Button emphasis={e} surface={s} disabled>Disabled</Button>
              </div>
            ))}
          </React.Fragment>
        ))}
      </div>

      <h2 style={{ ...label, marginTop: "var(--space-48)" }}>Sizes · primary on light</h2>
      <div style={{ ...ground("light"), padding: "var(--space-20)", borderRadius: "var(--radius-lg)",
                    display: "flex", gap: "var(--space-12)", alignItems: "center", flexWrap: "wrap" }}>
        {SIZES.map((s) => <Button key={s} size={s}>{s.toUpperCase()}</Button>)}
        <Button shape="pill">Pill</Button>
        <Button href="#">As a link</Button>
      </div>

      <h2 style={{ ...label, marginTop: "var(--space-40)" }}>
        Tone · emergency — reserved for genuine emergency affordances
      </h2>
      <div style={{ ...ground("light"), padding: "var(--space-20)", borderRadius: "var(--radius-lg)",
                    display: "flex", gap: "var(--space-12)", alignItems: "center", flexWrap: "wrap" }}>
        {EMPHASIS.map((e) => (
          <Button key={e} emphasis={e} tone="emergency">{e}</Button>
        ))}
      </div>
    </main>
  );
}
