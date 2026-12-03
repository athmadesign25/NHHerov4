import Image from "next/image";
import { useId, type CSSProperties } from "react";
import { BadgePercent, IndianRupee, ShieldPlus } from "lucide-react";
import styles from "./BenefitIcon.module.css";

export function SponsorMark({ id }: { id: string }) {
  const oneHealth = id === "one-health-lite";
  return <span className={styles.brand} aria-hidden><Image src={`/icons/benefits/${oneHealth ? "one-health" : "nh"}.svg`} alt="" width={oneHealth ? 104 : 44} height={44} className={oneHealth ? styles.oneHealth : styles.nh} /></span>;
}

export default function BenefitIcon({ kind }: { kind: "coupon" | "sponsorship" | "credits" }) {
  const gradientId = `benefit-${useId()}`;
  const Icon = kind === "coupon" ? BadgePercent : ShieldPlus;
  return <span className={styles.slot} aria-hidden>
    {kind === "credits" ? <span className={styles.coin}><IndianRupee size={14} strokeWidth={1.8} /></span>
      : <Icon className={`${styles.filled} ${styles.gradient}`} size={20} strokeWidth={1.6} style={{ "--benefit-gradient": `url(#${gradientId})` } as CSSProperties}>
        <defs><linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop className={kind === "coupon" ? styles.couponGradientStart : styles.sponsorGradientStart} offset="0%" />
          <stop className={kind === "coupon" ? styles.couponGradientEnd : styles.sponsorGradientEnd} offset="100%" />
        </linearGradient></defs>
      </Icon>}
  </span>;
}
