"use client";

import { useId } from "react";
import CouponIcon from "../CouponIcon";
import HealthCreditIcon from "../HealthCreditIcon";
import type { BenefitKind } from "../BenefitIcon";
import styles from "./SummaryBenefitIcon.module.css";

export default function SummaryBenefitIcon({ kind }: { kind: BenefitKind }) {
  const gradient = useId();
  return <span className={styles.icon} data-kind={kind} aria-hidden="true">
    {kind === "coupon" ? <CouponIcon /> : kind === "credits" ? <HealthCreditIcon /> : <svg viewBox="0 0 32 32" focusable="false">
      <defs>
        <linearGradient id={gradient} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" className={styles.start} />
          <stop offset="100%" className={styles.end} />
        </linearGradient>
      </defs>

        <path fill={`url(#${gradient})`} d="M16 2c3.1 2.8 6.7 3.8 11 4.5v9c0 6-4.4 10.8-11 14.5C9.4 26.3 5 21.5 5 15.5v-9C9.3 5.8 12.9 4.8 16 2Z" />
        <path className={styles.symbol} d="M16 11v10m-5-5h10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>}
  </span>;
}
