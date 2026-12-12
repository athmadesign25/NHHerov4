"use client";

import type { ReactNode, RefObject } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import useProfileDockReveal from "@/features/booking/shared/useProfileDockReveal";
import styles from "./ProfileActionDock.module.css";

interface Props {
  dockRef: RefObject<HTMLElement | null>;
  label: string;
  title: string;
  subtitle?: string;
  thumbnail?: ReactNode;
  bookable: boolean;
  inactive?: boolean;
  tone?: "light" | "dark";
  revealAfterHeroAction?: boolean;
  persistentQuery?: string;
  children: ReactNode;
}

export default function ProfileActionDock({ dockRef, label, title, subtitle, thumbnail, bookable, inactive, tone = "light", revealAfterHeroAction, persistentQuery, children }: Props) {
  const reveal = useProfileDockReveal(dockRef, revealAfterHeroAction ? "[data-profile-hero-action]" : undefined, persistentQuery);
  const hidden = reveal?.visible === false;
  const reduced = useReducedMotion();
  return (
    <aside ref={dockRef} className={styles.dock} data-reveal={reveal ? (hidden ? "hidden" : "visible") : "pending"} data-profile-booking data-expanded={false} data-started={false} data-bookable={bookable} data-tone={tone}
      aria-label={label} inert={inactive || hidden || undefined} aria-hidden={inactive || hidden || undefined}>
      <motion.div key={reveal ? "measured" : "pending"} className={styles.animatedSurface} initial={false}
        animate={reveal ? { y: hidden ? "140%" : "0%", scale: hidden ? 0.96 : 1, opacity: hidden ? 0 : 1 } : undefined}
        transition={{ duration: reduced || !reveal?.animate ? 0 : hidden ? duration.moderate : duration.slow, ease: hidden ? ease.standard : ease.out }}>
        <span className={styles.bookingAccent} aria-hidden="true">
          <span className={styles.accentGlow}><span className={styles.accentTrack} /></span>
          <span className={styles.accentStroke}><span className={styles.accentTrack} /></span>
        </span>
        <div className={styles.surface}>
          <div className={styles.summary} data-appointment-summary>
            <div className={styles.doctorIdentity}>
              {thumbnail}
              <div className={styles.identityText}>
                <strong>{title}</strong>
                {subtitle && <span>{subtitle}</span>}
              </div>
            </div>
            <div className={styles.actionGroup}>{children}</div>
          </div>
        </div>
      </motion.div>
    </aside>
  );
}
