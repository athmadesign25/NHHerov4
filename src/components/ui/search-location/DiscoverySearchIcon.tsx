"use client";

import { useId } from "react";
import { Search } from "lucide-react";
import styles from "./DiscoverySearchIcon.module.css";

/** The Treatments search icon, including its dark-to-light gradient stops. */
export default function DiscoverySearchIcon() {
  const gradientId = useId();
  return <Search size={18} strokeWidth={2} stroke={`url(#${gradientId})`} aria-hidden="true">
    <defs>
      <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" className={styles.cyan} />
        <stop offset="50%" className={styles.violet} />
        <stop offset="100%" className={styles.red} />
      </linearGradient>
    </defs>
  </Search>;
}
