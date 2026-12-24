"use client";

import { COOKIE_PREFERENCES_EVENT } from "@/lib/cookieConsent";
import styles from "./CookieConsent.module.css";

export default function CookiePreferencesButton({ className }: { className?: string }) {
  return <button type="button" className={`${styles.settingsButton} ${className ?? ""}`}
    onClick={() => window.dispatchEvent(new Event(COOKIE_PREFERENCES_EVENT))}>Cookie settings</button>;
}
