export const COOKIE_CONSENT_NAME = "nh_cookie_consent";
export const COOKIE_PREFERENCES_EVENT = "nh:open-cookie-preferences";
export const COOKIE_CONSENT_EVENT = "nh:cookie-consent-changed";
const CONSENT_LIFETIME_SECONDS = 180 * 24 * 60 * 60;

export interface CookiePreferences {
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}
export interface CookieConsent extends CookiePreferences {
  version: 1;
  necessary: true;
  updatedAt: number;
}

export function readCookieConsent(): CookieConsent | null {
  if (typeof document === "undefined") return null;
  try {
    const encoded = document.cookie.split(";").map(value => value.trim()).find(value => value.startsWith(`${COOKIE_CONSENT_NAME}=`))?.slice(COOKIE_CONSENT_NAME.length + 1);
    if (!encoded) return null;
    const consent: unknown = JSON.parse(decodeURIComponent(encoded));
    if (!consent || typeof consent !== "object") return null;
    const value = consent as Partial<CookieConsent>;
    if (value.version !== 1 || value.necessary !== true || (value.functional !== undefined && typeof value.functional !== "boolean") || typeof value.analytics !== "boolean" || typeof value.marketing !== "boolean" || typeof value.updatedAt !== "number" || !Number.isFinite(value.updatedAt)) return null;
    const age = Date.now() - value.updatedAt;
    return age >= 0 && age < CONSENT_LIFETIME_SECONDS * 1000 ? { ...value, functional: value.functional ?? false } as CookieConsent : null;
  } catch { return null; }
}

export function saveCookieConsent(preferences: CookiePreferences): CookieConsent {
  const consent: CookieConsent = { version: 1, necessary: true, functional: preferences.functional, analytics: preferences.analytics, marketing: preferences.marketing, updatedAt: Date.now() };
  try {
    document.cookie = `${COOKIE_CONSENT_NAME}=${encodeURIComponent(JSON.stringify(consent))}; Path=/; Max-Age=${CONSENT_LIFETIME_SECONDS}; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  } catch { /* The choice still applies to this visit when browser storage is unavailable. */ }
  window.dispatchEvent(new CustomEvent<CookieConsent>(COOKIE_CONSENT_EVENT, { detail: consent }));
  return consent;
}
