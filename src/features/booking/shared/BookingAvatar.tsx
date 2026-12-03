"use client";

import MemberAvatar from "../design17/MemberAvatar";
import styles from "./BookingAvatar.module.css";

/** One portrait treatment across the booking journey, including initials and image errors. */
export default function BookingAvatar({ src, name, kind = "member", colorfulInitials = false }: {
  src?: string;
  name: string;
  kind?: "doctor" | "member";
  colorfulInitials?: boolean;
}) {
  // A member keeps the same colour when the list order or selected state changes.
  const tones = [styles.green, styles.teal, styles.violet, styles.amber, styles.rose];
  const hash = Array.from(name.trim().toLowerCase()).reduce((value, char) => (value * 31 + (char.codePointAt(0) ?? 0)) >>> 0, 0);
  const tone = colorfulInitials && kind === "member" ? `${styles.colorful} ${tones[hash % tones.length]}` : "";
  return <MemberAvatar src={src} name={name} size={48}
    className={`${styles.avatar} ${kind === "doctor" ? styles.doctor : ""} ${tone}`} />;
}
