import type { Metadata } from "next";
import CookiePreferencesButton from "@/components/privacy/CookiePreferencesButton";
import styles from "@/components/privacy/CookieConsent.module.css";

export const metadata: Metadata = { title: "Cookie Policy | Narayana Health" };
export default function CookiePolicyPage() {
  return <article className={styles.policyPage}>
    <h1>Cookie policy</h1>
    <p>Cookies are small pieces of information stored by your browser. Necessary cookies support essential website functions. Optional functional, analytics, and marketing categories require your choice.</p>
    <p>Your preferences are saved for up to 180 days in a cookie called <code>nh_cookie_consent</code>. It contains your category choices and the time you saved them.</p>
    <p>Functional preferences let you choose whether tools may remember your settings. Analytics preferences let you choose whether tools may measure website use. Marketing preferences let you choose whether tools may personalise content or measure campaigns.</p>
    <p>You can change your preferences below or through Cookie settings in the footer. You can also delete cookies using your browser settings.</p>
    <CookiePreferencesButton className={styles.textLink} />
  </article>;
}
