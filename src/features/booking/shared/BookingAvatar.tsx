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
  return <MemberAvatar src={src} name={name} size={48} colorfulInitials={colorfulInitials && kind === "member"}
    className={`${styles.avatar} ${kind === "doctor" ? styles.doctor : ""}`} />;
}
