"use client";

import React, { ReactNode, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./PinnedStickyShell.module.css";

interface PinnedStickyShellProps {
  isPinned: boolean;
  motionKey?: string;
  gradientBlur?: boolean;
  solidSurface?: boolean;
  elevated?: boolean;
  children: ReactNode;
}

const activePinnedShells = new Set<string>();

/**
 * Reusable fixed top sticky shell synced 1:1 with Navbar visibility (68px desktop, 56px mobile, 0px hidden).
 * Uses a crisp solid-frosted bar when only breadcrumbs are shown (gradientBlur=false),
 * and a soft short feathered blur edge when full search/filters are pinned (gradientBlur=true).
 */
export default function PinnedStickyShell({
  isPinned,
  motionKey = "pinned-sticky-shell",
  gradientBlur = true,
  solidSurface = false,
  elevated = false,
  children,
}: PinnedStickyShellProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof document === "undefined") return;

    if (isPinned) {
      activePinnedShells.add(motionKey);
      document.documentElement.setAttribute("data-pinned-bar-visible", "true");

      const measureHeight = () => {
        if (panelRef.current) {
          const h = panelRef.current.offsetHeight;
          if (h > 20) {
            document.documentElement.style.setProperty("--pinned-dock-height", `${h}px`);
          }
        }
      };

      measureHeight();

      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== "undefined" && panelRef.current) {
        ro = new ResizeObserver(measureHeight);
        ro.observe(panelRef.current);
      }

      return () => {
        if (ro) ro.disconnect();
        activePinnedShells.delete(motionKey);
        if (activePinnedShells.size === 0) {
          document.documentElement.setAttribute("data-pinned-bar-visible", "false");
        }
      };
    } else {
      activePinnedShells.delete(motionKey);
      if (activePinnedShells.size === 0) {
        document.documentElement.setAttribute("data-pinned-bar-visible", "false");
      }
    }
  }, [isPinned, motionKey]);

  useEffect(() => {
    return () => {
      activePinnedShells.delete(motionKey);
      if (typeof document !== "undefined" && activePinnedShells.size === 0) {
        document.documentElement.removeAttribute("data-pinned-bar-visible");
        document.documentElement.style.removeProperty("--pinned-dock-height");
      }
    };
  }, [motionKey]);

  return (
    <div className={`${styles.fixedStickyShell} ${elevated ? styles.fixedStickyShellElevated : ""}`}>
      <AnimatePresence>
        {isPinned && (
          <motion.div
            key={motionKey}
            ref={panelRef}
            className={`${styles.fixedStickyPanel} ${
              gradientBlur ? styles.fixedStickyPanelBlurred : styles.fixedStickyPanelCrisp
            } ${solidSurface ? styles.fixedStickyPanelSolid : ""}`}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
