"use client";

import { useState } from "react";
import { Check, Download, Share2 } from "lucide-react";
import styles from "./Reading.module.css";

interface InsightHeaderActionsProps {
  title: string;
  summary?: string;
}

export default function InsightHeaderActions({ title, summary }: InsightHeaderActionsProps) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text: summary, url });
        return;
      } catch (err) {
        if ((err as DOMException)?.name === "AbortError") return;
      }
    }
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2400);
      }
    } catch {
      // Clipboard unavailable
    }
  }

  function handleDownload() {
    if (typeof window === "undefined") return;
    window.print();
  }

  return (
    <div className={styles.headerActions} role="group" aria-label="Article actions">
      <button
        type="button"
        className={styles.headerActionBtn}
        onClick={handleShare}
        aria-label={copied ? "Link copied" : `Share ${title}`}
      >
        {copied ? <Check aria-hidden="true" /> : <Share2 aria-hidden="true" />}
        <span>{copied ? "Copied" : "Share"}</span>
      </button>
      <button
        type="button"
        className={styles.headerActionBtn}
        onClick={handleDownload}
        aria-label={`Download ${title}`}
      >
        <Download aria-hidden="true" />
        <span>Download</span>
      </button>
    </div>
  );
}
