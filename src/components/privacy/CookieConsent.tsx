"use client";

import { useEffect, useRef, useState } from "react";
import type Lenis from "lenis";
import { COOKIE_PREFERENCES_EVENT, readCookieConsent, saveCookieConsent, type CookiePreferences } from "@/lib/cookieConsent";
import styles from "./CookieConsent.module.css";

export default function CookieConsent() {
  const dialog = useRef<HTMLDialogElement>(null);
  const releaseScroll = useRef<(() => void) | null>(null);
  const [view, setView] = useState<"intro" | "preferences" | "policy">("intro");
  const [preferences, setPreferences] = useState<CookiePreferences>({ analytics: false, marketing: false });

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const open = () => {
      if (element.open) return;
      const overflow = document.documentElement.style.overflow;
      const scroller = (window as Window & { __lenis?: Lenis }).__lenis;
      const stopped = scroller?.isStopped ?? false;
      document.documentElement.style.overflow = "hidden";
      scroller?.stop();
      releaseScroll.current = () => {
        document.documentElement.style.overflow = overflow;
        if (!stopped) scroller?.start();
      };
      element.showModal();
    };
    const close = () => {
      // Ignore a queued close event if the dialog has already reopened.
      if (element.open) return;
      releaseScroll.current?.();
      releaseScroll.current = null;
    };
    const reopen = () => {
      const saved = readCookieConsent();
      setPreferences({ analytics: saved?.analytics ?? false, marketing: saved?.marketing ?? false });
      setView("preferences");
      open();
    };
    element.addEventListener("close", close);
    window.addEventListener(COOKIE_PREFERENCES_EVENT, reopen);
    if (!readCookieConsent()) open();
    return () => {
      window.removeEventListener(COOKIE_PREFERENCES_EVENT, reopen);
      element.removeEventListener("close", close);
      element.close();
      close();
    };
  }, []);

  function choose(choice: CookiePreferences) {
    saveCookieConsent(choice);
    dialog.current?.close();
    releaseScroll.current?.();
    releaseScroll.current = null;
  }

  return <dialog ref={dialog} className={styles.dialog} data-lenis-prevent
    aria-labelledby="cookie-consent-title" aria-describedby={view === "intro" ? "cookie-consent-description" : undefined}
    onCancel={event => event.preventDefault()}>
    <div className={styles.content}>
      <h2 id="cookie-consent-title">{view === "intro" ? <>Want a cookie? <span aria-hidden="true">🍪</span></> : view === "preferences" ? "Your cookie preferences" : "Cookie policy"}</h2>
      {view === "intro" ? <>
        <div id="cookie-consent-description" className={styles.description}>
          <p>We use cookies and similar technologies to help the website work and, with your permission, understand how it is used. Read our <button type="button" className={styles.textLink} onClick={() => setView("policy")}>cookie policy</button>.</p>
          <p>You can accept all cookies or manage your preferences. Optional cookies stay off until you choose them.</p>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={() => choose({ analytics: true, marketing: true })}>Accept all cookies</button>
          <button type="button" className={styles.secondary} onClick={() => setView("preferences")}>Manage cookies</button>
        </div>
      </> : view === "preferences" ? <>
        <p className={styles.description}>Choose which optional cookies you allow. Necessary cookies are always on so the website can work.</p>
        <div className={styles.options}>
          <label className={styles.option}><span><strong>Necessary cookies</strong><span>Support essential website functions and remember your cookie choice.</span></span><input type="checkbox" checked disabled aria-label="Necessary cookies, always on" /></label>
          <label className={styles.option}><span><strong>Analytics cookies</strong><span>Help us understand website visits and improve your experience.</span></span><input type="checkbox" checked={preferences.analytics} onChange={event => setPreferences({ ...preferences, analytics: event.target.checked })} /></label>
          <label className={styles.option}><span><strong>Marketing cookies</strong><span>Help personalise content and measure the effectiveness of campaigns.</span></span><input type="checkbox" checked={preferences.marketing} onChange={event => setPreferences({ ...preferences, marketing: event.target.checked })} /></label>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={() => choose(preferences)}>Save preferences</button>
          <button type="button" className={styles.secondary} onClick={() => choose({ analytics: false, marketing: false })}>Use necessary cookies only</button>
          <button type="button" className={styles.textLink} onClick={() => setView("intro")}>Back</button>
        </div>
      </> : <>
        <div className={styles.description}><p>Cookies are small pieces of information stored by your browser. Necessary cookies support essential functions; optional categories require your choice.</p><p>We remember your choice for up to 180 days in a cookie called <code>nh_cookie_consent</code>. This stores your preferences and the time you saved them.</p><p>You can change your choice at any time using Cookie settings in the footer. You can also remove cookies through your browser settings.</p></div>
        <button type="button" className={styles.secondary} onClick={() => setView("preferences")}>Manage cookies</button>
      </>}
    </div>
  </dialog>;
}
