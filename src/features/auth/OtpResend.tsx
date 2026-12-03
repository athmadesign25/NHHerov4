"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { Mail, MessageSquareMore } from "lucide-react";
import styles from "./OtpResend.module.css";

const COOLDOWN_SECONDS = 30;
type Channel = "SMS" | "WhatsApp" | "Email";

/** Resend interaction for the existing demo sign-in flow. */
export default function OtpResend({ method, onResend }: { method: "mobile" | "email"; onResend: (channel: Channel) => void }) {
  const id = useId();
  const deadline = useRef(0);
  const [remaining, setRemaining] = useState(COOLDOWN_SECONDS);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    deadline.current = Date.now() + COOLDOWN_SECONDS * 1000;
    const refresh = () => setRemaining(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)));
    const timer = window.setInterval(refresh, 1000);
    document.addEventListener("visibilitychange", refresh);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
  }, []);

  const handleResend = useCallback((channel: Channel) => {
    if (Date.now() < deadline.current) return;
    deadline.current = Date.now() + COOLDOWN_SECONDS * 1000;
    setRemaining(COOLDOWN_SECONDS);
    setFeedback(channel === "WhatsApp" ? "OTP sent on WhatsApp." : channel === "SMS" ? "OTP sent to your mobile number." : "OTP sent to your email address.");
    onResend(channel);
  }, [onResend]);
  const channels: Channel[] = method === "mobile" ? ["SMS", "WhatsApp"] : ["Email"];

  return <div className={styles.resend}>
    <p id={id}>{remaining > 0 ? <>Resend OTP in <span role="timer" aria-live="off">00:{String(remaining).padStart(2, "0")}</span></> : "Resend OTP via"}</p>
    <div className={styles.channels} role="group" aria-labelledby={id}>
      {channels.map(channel => <button key={channel} type="button" disabled={remaining > 0} onClick={() => handleResend(channel)} aria-label={`Resend OTP via ${channel}`}>
        {channel === "WhatsApp" ? <Image src="/icons/whatsapp.svg" width={24} height={24} alt="" /> : channel === "SMS" ? <MessageSquareMore aria-hidden /> : <Mail aria-hidden />}
        {channel}
      </button>)}
    </div>
    <span className={styles.feedback} role="status">{feedback}</span>
  </div>;
}
