"use client";

import { useId } from "react";
import styles from "./BenefitIcon.module.css";

export default function CouponIcon() {
  const gradient = useId();
  return <svg viewBox="0 0 32 32" className={styles.couponMark} aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={gradient} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" className={styles.couponGradientStart} />
        <stop offset="100%" className={styles.couponGradientEnd} />
      </linearGradient>
    </defs>
        <path fill={`url(#${gradient})`} transform="scale(1.333333)" d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.76 0 4 4 0 0 1-4.77-4.77 4 4 0 0 1 0-6.76Z" />
        <g className={styles.couponDetail}>
          <path d="m12 21 9-10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="12" r="1.5" /><circle cx="21" cy="21" r="1.5" />
        </g>
  </svg>;
}
