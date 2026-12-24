"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import type Lenis from "lenis";
import { COOKIE_PREFERENCES_EVENT, readCookieConsent, saveCookieConsent, type CookiePreferences } from "@/lib/cookieConsent";
import styles from "./CookieConsent.module.css";

export default function CookieConsent() {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduceMotion = useReducedMotion();
  const releaseScroll = useRef<(() => void) | null>(null);
  const [view, setView] = useState<"intro" | "preferences" | "policy">("intro");
  const [preferences, setPreferences] = useState<CookiePreferences>({ functional: false, analytics: false, marketing: false });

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
    let arrivalTimer: ReturnType<typeof setTimeout> | undefined;
    const reopen = () => {
      clearTimeout(arrivalTimer);
      const saved = readCookieConsent();
      setPreferences({ functional: saved?.functional ?? false, analytics: saved?.analytics ?? false, marketing: saved?.marketing ?? false });
      setView("preferences");
      open();
    };
    element.addEventListener("close", close);
    window.addEventListener(COOKIE_PREFERENCES_EVENT, reopen);
    if (!readCookieConsent()) arrivalTimer = setTimeout(() => {
      if (!readCookieConsent()) open();
    }, 2000);
    return () => {
      clearTimeout(arrivalTimer);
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

  return <motion.dialog layout transition={{ layout: { duration: reduceMotion ? 0 : duration.emphasis, ease: ease.out } }} ref={dialog} className={styles.dialog} data-lenis-prevent
    aria-labelledby="cookie-consent-title" aria-describedby={view === "intro" ? "cookie-consent-description" : undefined}
    onCancel={event => event.preventDefault()}>
    <div className={styles.frame}>
    <AnimatePresence mode="wait" initial={false}>
    <motion.div layout="position" key={view} className={styles.content}
      initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
      transition={{ duration: reduceMotion ? 0 : duration.base, ease: ease.out }}
      onAnimationComplete={() => dialog.current?.querySelector<HTMLHeadingElement>("h2")?.focus({ preventScroll: true })}>
      {view === "intro" && <div className={styles.cookieArt} aria-hidden="true"><span className={styles.cookieOrbit} /><span className={styles.cookieEmoji}>🍪</span><span className={styles.sparkle}>✦</span><span className={styles.smallSparkle}>✦</span><span className={styles.accentDot} /></div>}
      <h2 id="cookie-consent-title" tabIndex={-1}>{view === "intro" ? "Cookie preferences" : view === "preferences" ? "Preferences" : "Cookie policy"}</h2>
      {view === "intro" ? <>
        <div id="cookie-consent-description" className={styles.description}>
          <p>We use cookies to run our site and, with your permission, for analytics and ads. <button type="button" className={styles.textLink} onClick={() => setView("policy")}>Cookie Policy</button>.</p>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={() => choose({ functional: true, analytics: true, marketing: true })}>Accept all</button>
          <button type="button" className={styles.secondary} onClick={() => choose({ functional: false, analytics: false, marketing: false })}>Reject all</button>
          <button type="button" className={styles.secondary} onClick={() => setView("preferences")}>Manage</button>
        </div>
      </> : view === "preferences" ? <>
        <p className={styles.description}>Choose which optional cookies you allow. Necessary cookies are always on so the website can work.</p>
        <div className={styles.options}>
          <label className={styles.option}><span><strong>Necessary (always on)</strong><span>Keeps the site working.</span></span><input type="checkbox" checked disabled aria-label="Necessary cookies, always on" /></label>
          <label className={styles.option}><span><strong>Functional</strong><span>Remembers your settings.</span></span><input type="checkbox" checked={preferences.functional} onChange={event => setPreferences({ ...preferences, functional: event.target.checked })} /></label>
          <label className={styles.option}><span><strong>Analytics</strong><span>Helps us improve the site.</span></span><input type="checkbox" checked={preferences.analytics} onChange={event => setPreferences({ ...preferences, analytics: event.target.checked })} /></label>
          <label className={styles.option}><span><strong>Marketing</strong><span>Shows you relevant ads.</span></span><input type="checkbox" checked={preferences.marketing} onChange={event => setPreferences({ ...preferences, marketing: event.target.checked })} /></label>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={() => choose(preferences)}>Save preferences</button>
          <button type="button" className={styles.secondary} onClick={() => choose({ functional: false, analytics: false, marketing: false })}>Use necessary cookies only</button>
          <button type="button" className={styles.textLink} onClick={() => setView("intro")}>Back</button>
        </div>
      </> : <>
        <div className={styles.description}><p>Cookies are small pieces of information stored by your browser. Necessary cookies support essential functions; optional categories require your choice.</p><p>We remember your choice for up to 180 days in a cookie called <code>nh_cookie_consent</code>. This stores your preferences and the time you saved them.</p><p>You can change your choice at any time using Cookie settings in the footer. You can also remove cookies through your browser settings.</p></div>
        <button type="button" className={styles.secondary} onClick={() => setView("preferences")}>Manage</button>
      </>}
    </motion.div>
    </AnimatePresence>
    </div>
  </motion.dialog>;
}
