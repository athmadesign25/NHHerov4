"use client";

/**
 * Hand-rolled dialog vs the Radix equivalent, side by side.
 *
 * Open each and try the list underneath. The visual result is meant to be
 * identical -- same stylesheet, same markup. The difference is behavioural,
 * and only shows up when you use a keyboard or open one dialog from inside
 * another.
 */

import { useState } from "react";
import HealthDialog from "@/features/health-checkups/HealthDialog";
import HealthDialogRadix from "@/features/health-checkups/HealthDialogRadix";
import { Button } from "@/components/ui/Button";
import { LabNav } from "../LabNav";

const CHECKS = [
  ["Tab cycles inside the dialog", "only <dialog showModal> gives this; a portalled div does not"],
  ["Shift+Tab stops at the first control", "same"],
  ["Escape closes", "both"],
  ["Focus returns to the trigger on close", "hand-rolled does this manually"],
  ["Background is inert to a screen reader", "needs aria-hidden/inert on siblings"],
  ["Page behind does not scroll", "both, by different means"],
  ["A nested dialog restores scroll correctly", "the wasStopped guard; 3 dialogs get this wrong today"],
];

export default function DialogLab() {
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  const [nested, setNested] = useState(false);

  const body = (
    <div style={{ display: "grid", gap: "var(--space-12)" }}>
      <p style={{ color: "var(--color-text-secondary)", margin: 0 }}>
        Try: press <kbd>Tab</kbd> repeatedly, then <kbd>Escape</kbd>. Watch where
        focus lands when it closes.
      </p>
      <input placeholder="first focusable" style={{ padding: "var(--space-12)",
        border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)" }} />
      <input placeholder="second focusable" style={{ padding: "var(--space-12)",
        border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)" }} />
      <Button size="sm" emphasis="secondary" onClick={() => setNested(true)}>
        Open a nested dialog
      </Button>
    </div>
  );

  return (
    <main style={{ padding: "calc(var(--nav-height) + var(--space-48)) var(--space-24) var(--space-48)", maxWidth: 820, margin: "0 auto" }}>
      <LabNav current="/ds-lab/dialog" />
      <h1 style={{ fontSize: "var(--font-size-3xl)", lineHeight: "var(--leading-tight)",
                   color: "var(--color-text)" }}>Dialog — hand-rolled vs Radix</h1>
      <p style={{ color: "var(--color-text-secondary)", maxWidth: "64ch" }}>
        Same props, same stylesheet, same markup. Identical on screen; the
        difference is what happens on a keyboard.
      </p>

      <div style={{ display: "flex", gap: "var(--space-16)", margin: "var(--space-32) 0" }}>
        <Button onClick={() => setA(true)}>Open hand-rolled</Button>
        <Button emphasis="secondary" onClick={() => setB(true)}>Open Radix</Button>
      </div>

      <h2 style={{ fontSize: "var(--font-size-sm)", letterSpacing: ".08em",
                   textTransform: "uppercase", color: "var(--color-text-muted)" }}>
        What to check in each
      </h2>
      <ol style={{ color: "var(--color-text-secondary)", lineHeight: "var(--leading-relaxed)" }}>
        {CHECKS.map(([what, note]) => (
          <li key={what}>
            {what}{" "}
            <span style={{ color: "var(--color-text-muted)", fontSize: "var(--font-size-sm)" }}>
              — {note}
            </span>
          </li>
        ))}
      </ol>

      {a && (
        <HealthDialog title="Hand-rolled dialog" onClose={() => setA(false)}>
          {body}
        </HealthDialog>
      )}
      {b && (
        <HealthDialogRadix title="Radix dialog" onClose={() => setB(false)}>
          {body}
        </HealthDialogRadix>
      )}
      {nested && (
        <HealthDialogRadix title="Nested" onClose={() => setNested(false)}>
          <p style={{ color: "var(--color-text-secondary)" }}>
            Close this one. The dialog underneath should still be open, and the
            page behind it should still not scroll.
          </p>
        </HealthDialogRadix>
      )}
    </main>
  );
}
