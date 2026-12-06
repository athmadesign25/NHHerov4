"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import FilledContactIcon from "@/components/ui/FilledContactIcon";
import styles from "./OtpResend.module.css";

const COOLDOWN_SECONDS = 30;
const FEEDBACK_DURATION_MS = 4000;
type Channel = "SMS" | "WhatsApp" | "Email";

/** Resend interaction for the demo sign-in and MRN verification flows. */
export default function OtpResend({ method, onResend }: { method: "mobile" | "email" | "mrn"; onResend: (channel: Channel) => void }) {
  const id = useId();
  const reducedMotion = useReducedMotion();
  const deadline = useRef(0);
  const [remaining, setRemaining] = useState(COOLDOWN_SECONDS);
  const [feedback, setFeedback] = useState("");
  const codeLabel = method === "mrn" ? "code" : "OTP";

  useEffect(() => {
    deadline.current = Date.now() + COOLDOWN_SECONDS * 1000;
    const refresh = () => setRemaining(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)));
    const timer = window.setInterval(refresh, 1000);
    document.addEventListener("visibilitychange", refresh);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
  }, []);

  useEffect(() => {
    if (!feedback) return;
    const timeout = window.setTimeout(() => setFeedback(""), FEEDBACK_DURATION_MS);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const handleResend = useCallback((channel: Channel) => {
    if (Date.now() < deadline.current) return;
    deadline.current = Date.now() + COOLDOWN_SECONDS * 1000;
    setRemaining(COOLDOWN_SECONDS);
    if (method === "mrn") setFeedback(channel === "SMS" ? "Code resent to the registered mobile number." : "Code resent to the registered email address.");
    else setFeedback(channel === "WhatsApp" ? "OTP sent on WhatsApp." : channel === "SMS" ? "OTP sent to your mobile number." : "OTP sent to your email address.");
    onResend(channel);
  }, [method, onResend]);
  const channels: Channel[] = method === "mrn" ? ["SMS", "Email"] : method === "mobile" ? ["SMS", "WhatsApp"] : ["Email"];

  return <div className={styles.resend} data-mrn-resend={method === "mrn" || undefined} data-mobile-login={method === "mobile" || undefined}>
    <p id={id}>{remaining > 0 ? <>Resend {codeLabel} in <span role="timer" aria-live="off">00:{String(remaining).padStart(2, "0")}</span></> : `Resend ${codeLabel} via`}</p>
    <div className={styles.channels} role="group" aria-labelledby={id}>
      {channels.map(channel => <button key={channel} type="button" disabled={remaining > 0} onClick={() => handleResend(channel)} aria-label={`Resend ${codeLabel} via ${channel}`}>
        {channel === "WhatsApp"
          ? <Image src={remaining > 0 ? "/icons/whatsapp-filled.svg#inactive" : "/icons/whatsapp-filled.svg"} unoptimized width={24} height={24} alt="" />
          : <FilledContactIcon kind={channel === "SMS" ? "sms" : "email"} />}
        {channel}
      </button>)}
    </div>
    <span className={styles.feedback} role="status">
      <AnimatePresence>
        {feedback && <motion.span key={feedback} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : duration.fast, ease: ease.out }}>{feedback}</motion.span>}
      </AnimatePresence>
    </span>
  </div>;
}
