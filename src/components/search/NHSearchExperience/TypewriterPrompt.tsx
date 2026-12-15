"use client";

import { useEffect, useState } from "react";

const PHRASES = [
  "How can we help you today?",
  "Find a cardiologist in Bangalore...",
  "I have fever, cough and body ache...",
  "Book an appointment with a neurologist...",
  "Nearest 24/7 Narayana hospital...",
  "Consult an orthopedic doctor for knee pain...",
  "Describe your symptoms for instant AI guidance...",
  "Upload health reports for a clinical summary...",
];

const COMPACT_PHRASES = [
  "How can we help today?",
  "Find a cardiologist...",
  "Fever, cough or body ache...",
  "Book a neurologist...",
  "Nearest 24/7 hospital...",
  "Knee pain specialist...",
  "Describe your symptoms...",
  "Upload health report...",
];

const TYPE_MS = 38;
const DELETE_MS = 20;
const HOLD_MS = 1800;

export default function TypewriterPrompt({
  className,
  style,
  compact = false,
}: {
  className?: string;
  style?: React.CSSProperties;
  compact?: boolean;
}) {
  const phrases = compact ? COMPACT_PHRASES : PHRASES;
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const full = phrases[phraseIndex % phrases.length];
    let timeout: ReturnType<typeof setTimeout>;

    if (!deleting && text === full) {
      timeout = setTimeout(() => setDeleting(true), HOLD_MS);
    } else if (deleting && text === "") {
      timeout = setTimeout(() => {
        setDeleting(false);
        setPhraseIndex((i) => (i + 1) % phrases.length);
      }, 0);
    } else if (!full.startsWith(text) && text.length > 0) {
      // Viewport switched between compact and full phrases mid-cycle: reset cleanly.
      timeout = setTimeout(() => {
        setText("");
        setDeleting(false);
      }, 0);
    } else {
      timeout = setTimeout(() => {
        setText(full.slice(0, text.length + (deleting ? -1 : 1)));
      }, deleting ? DELETE_MS : TYPE_MS);
    }

    return () => clearTimeout(timeout);
  }, [text, deleting, phraseIndex, phrases, reducedMotion]);

  if (reducedMotion) {
    return (
      <span className={className} style={style}>
        {phrases[0]}
      </span>
    );
  }

  return (
    <span className={className} style={style}>
      {text}
      <span
        aria-hidden="true"
        style={{
          display: "inline-block",
          marginLeft: 2,
          animation: "nh-caret-blink 0.9s step-end infinite",
        }}
      >
        |
      </span>
    </span>
  );
}
