"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import filters from "@/app/search/doctors/DoctorFilters.module.css";
import styles from "./Contact.module.css";

export default function ContactForm({ recipient }: { recipient: string }) {
  const [consented, setConsented] = useState(false);
  return (
    <form className={styles.form} aria-label="Contact enquiry" onSubmit={(event) => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      const body = [
        `Full name: ${fields.get("name")}`,
        `Email: ${fields.get("email")}`,
        `Mobile: +91 ${fields.get("mobile")}`,
        "",
        String(fields.get("query") || ""),
      ].join("\n");
      window.location.href = `mailto:${recipient}?subject=Contact%20enquiry&body=${encodeURIComponent(body)}`;
    }}>
      <input aria-label="Full name" placeholder="Full Name*" name="name" autoComplete="name" required pattern=".*\S.*" maxLength={120} />
      <input aria-label="Email ID" placeholder="Email ID*" name="email" type="email" autoComplete="email" required maxLength={254} />
      <div className={styles.phone}>
        <span aria-hidden="true">🇮🇳 +91</span>
        <input aria-label="Indian mobile number, 10 digits" placeholder="Mobile Number*" name="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" required pattern="[0-9]{10}" title="Enter a 10-digit mobile number" maxLength={10} />
      </div>
      <textarea aria-label="Your query" placeholder="Your Query" name="query" rows={4} maxLength={2000} />
      <label className={styles.consent}>
        <span className={filters.checkControl}>
          <input type="checkbox" required checked={consented} onChange={event => setConsented(event.target.checked)} />
          <Check size={14} strokeWidth={2} absoluteStrokeWidth className={filters.checkIcon} aria-hidden />
        </span>
        <span>I have read and understood the <a href="https://www.narayanahealth.org/terms-of-use" target="_blank" rel="noopener noreferrer">Terms of Use</a> and <a href="https://www.narayanahealth.org/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</a> of Narayana Health and consent to being contacted.</span>
      </label>
      <div className={styles.actions}>
        <small>Submit opens your email app to send your enquiry.</small>
        <button type="submit" disabled={!consented}>Submit</button>
      </div>
    </form>
  );
}
