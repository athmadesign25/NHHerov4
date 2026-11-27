"use client";

/**
 * Button proof sheet. Not linked from navigation -- it exists so every
 * variant x size x state can be seen together, which is how the seven
 * different hover lifts went unnoticed in the first place.
 */

import { Button } from "@/components/ui/Button";
import type { ButtonVariant, ButtonSize } from "@/components/ui/Button";

const VARIANTS: ButtonVariant[] = [
  "primary", "inverse", "glass", "secondary", "ghost", "link", "emergency",
];
const SIZES: ButtonSize[] = ["xs", "sm", "md", "lg"];
const onDarkVariant = (v: ButtonVariant) => v === "inverse" || v === "glass";

export default function ButtonLab() {
  return (
    <main style={{ padding: "var(--space-48) var(--space-24)", maxWidth: 1100, margin: "0 auto" }}>
      <h1 style={{ fontSize: "var(--font-size-3xl)", lineHeight: "var(--leading-tight)", color: "var(--color-text)" }}>
        Button
      </h1>
      <p style={{ color: "var(--color-text-secondary)", maxWidth: "64ch" }}>
        Hover lifts 1px and steps the elevation ramp. Press returns it to the ground.
        Focus uses <code>--color-focus</code>, which re-points to its light counterpart
        on dark grounds. Movement stops under <code>prefers-reduced-motion</code>; colour
        and elevation do not.
      </p>

      {VARIANTS.map((v) => (
        <section key={v} style={{ marginTop: "var(--space-40)" }}>
          <h2 style={{ fontSize: "var(--font-size-sm)", letterSpacing: "0.08em",
                       textTransform: "uppercase", color: "var(--color-text-muted)" }}>
            {v}
          </h2>
          <div
            style={{
              display: "flex", gap: "var(--space-16)", alignItems: "center", flexWrap: "wrap",
              padding: "var(--space-24)", borderRadius: "var(--radius-lg)",
              background: onDarkVariant(v) ? "var(--navy-900)" : "var(--color-bg-alt)",
            }}
          >
            {SIZES.map((s) => (
              <Button key={s} variant={v} size={s} onDark={onDarkVariant(v)}>
                {s.toUpperCase()}
              </Button>
            ))}
            <Button variant={v} shape="pill" onDark={onDarkVariant(v)}>Pill</Button>
            <Button variant={v} disabled onDark={onDarkVariant(v)}>Disabled</Button>
            <Button variant={v} href="#" onDark={onDarkVariant(v)}>As a link</Button>
          </div>
        </section>
      ))}
    </main>
  );
}
