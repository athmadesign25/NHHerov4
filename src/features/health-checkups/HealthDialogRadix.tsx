"use client";

/**
 * PROTOTYPE -- the Radix equivalent of HealthDialog, for comparison.
 *
 * Same props, same stylesheet, same markup shape. What changes is what we
 * stop maintaining: Radix owns the focus trap, focus restore, `inert` on
 * background content, Escape, and nested-dialog ordering. The hand-written
 * version owns none of those beyond what <dialog showModal> gives it.
 *
 * Lenis still needs pausing -- that is ours, not Radix's -- so that stays,
 * but it now sits in one place behind onOpenChange rather than in an effect
 * that races the dialog's own lifecycle.
 */

import { useId, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type Lenis from "lenis";
import styles from "./HealthDialog.module.css";

export default function HealthDialogRadix({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const titleId = useId();

  // Lenis is our own smooth-scroll layer, so Radix cannot know about it.
  // Guarding on isStopped keeps a nested dialog from restarting the page
  // scroll underneath a parent that is still open -- the bug three of the
  // hand-rolled dialogs have today.
  const pauseLenis = (open: boolean) => {
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    if (!lenis) return;
    if (open) {
      if (!lenis.isStopped) lenis.stop();
    } else {
      lenis.start();
    }
  };

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        pauseLenis(open);
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        {/* Radix locks body scroll itself; no manual overflow bookkeeping. */}
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content
          className={`${styles.dialog} ${styles.centered} ${wide ? styles.wide : ""}`}
          aria-labelledby={titleId}
          data-lenis-prevent
        >
          <div className={styles.body}>
            <header className={styles.header}>
              <Dialog.Title id={titleId}>{title}</Dialog.Title>
              <Dialog.Close asChild>
                <button type="button" aria-label="Close dialog">
                  <X size={20} />
                </button>
              </Dialog.Close>
            </header>
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
