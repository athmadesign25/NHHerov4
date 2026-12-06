import Image from "next/image";
import { Check, ShieldPlus } from "lucide-react";
import styles from "./BenefitIcon.module.css";
import CouponIcon from "./CouponIcon";
import HealthCreditIcon from "./HealthCreditIcon";

export type BenefitKind = "coupon" | "sponsorship" | "credits";

export function AppliedBenefitBadge() {
  return <span className={styles.appliedTag}><Check size={12} strokeWidth={2.5} aria-hidden />Applied</span>;
}

export function SponsorMark({ id }: { id: string }) {
  const oneHealth = id === "one-health-lite";
  return <span className={styles.brand} aria-hidden><Image src={`/icons/benefits/${oneHealth ? "one-health" : "nh"}.svg`} alt="" loading="eager" width={oneHealth ? 104 : 44} height={44} className={oneHealth ? styles.oneHealth : styles.nh} /></span>;
}

export default function BenefitIcon({ kind, sponsorId }: { kind: BenefitKind; sponsorId?: string }) {
  return <span className={styles.slot} data-benefit-mark={kind} aria-hidden>
    {kind === "coupon" && <CouponIcon />}
    {kind === "credits" && <HealthCreditIcon />}
    {kind === "sponsorship" && (sponsorId ? <SponsorMark id={sponsorId} /> : <ShieldPlus className={styles.sponsorMark} strokeWidth={1.8} />)}
  </span>;
}
