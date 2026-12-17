"use client";

import { isHomeRoute } from "@/lib/homeRoutes";
import styles from "./HeroLogoSpotlight.module.css";

// Scope the experiment to care discovery. A route must also have a media hero;
// white booking/catalogue screens never acquire the spotlight.
const HERO_ROUTES = [
  "/hospitals", "/hospitals-clinics", "/clinics", "/specialities",
  "/centre-of-excellence", "/services", "/diagnostics", "/emergency",
  "/health-checkups", "/treatments", "/procedures", "/insights/journals", "/insights/case-studies", "/insights/patient-stories",
];

export function hasHeroLogoSpotlight(pathname: string) {
  return isHomeRoute(pathname) || /^\/[^/]+\/emergency-medicine\/?$/.test(pathname)
    || HERO_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}/`));
}

/** Render with the hero; only scroll and menu visibility changes animate. */
export default function HeroLogoSpotlight({ visible }: { visible: boolean }) {
  return <div className={styles.spotlight} data-hero-logo-spotlight data-visible={visible || undefined} aria-hidden="true">
    <div className={styles.topBlur} />
    <div className={styles.light} />
  </div>;
}
