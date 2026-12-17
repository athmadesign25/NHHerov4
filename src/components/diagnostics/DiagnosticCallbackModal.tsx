"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, FlaskConical, X } from "lucide-react";
import { NH_HELPLINE } from "@/lib/contact";
import { duration, ease } from "@/lib/motion";
import closeStyles from "@/components/ui/SheetCloseButton.module.css";
import styles from "./DiagnosticCallbackModal.module.css";

const NH_DIAGNOSTIC_CITIES = [
  "Bengaluru",
  "Kolkata",
  "Delhi NCR",
  "Gurugram",
  "Mumbai",
  "Ahmedabad",
  "Jaipur",
  "Mysuru",
  "Raipur",
  "Other",
] as const;

type CollectionMode = "home" | "centre";

export interface DiagnosticCallbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Pre-filled diagnostic test or scan title when opened from a detail page. */
  defaultTestName?: string;
}

export default function DiagnosticCallbackModal({
  isOpen,
  onClose,
  defaultTestName = "",
}: DiagnosticCallbackModalProps) {
  const titleId = useId();
  const descId = useId();
  const nameId = useId();
  const phoneId = useId();
  const cityId = useId();
  const testId = useId();

  const reduced = useReducedMotion();
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState<string>("Bengaluru");
  const [testName, setTestName] = useState(defaultTestName);
  const [collectionMode, setCollectionMode] = useState<CollectionMode>("home");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // Reset transient form state each time the modal opens (no patient PII persisted in storage).
  useEffect(() => {
    if (!isOpen) return;
    setFullName("");
    setPhone("");
    setCity("Bengaluru");
    setTestName(defaultTestName);
    setCollectionMode("home");
    setErrorMsg(null);
    setSubmitted(false);
  }, [isOpen, defaultTestName]);

  // Body scroll lock, Escape dismiss, and initial keyboard focus.
  useEffect(() => {
    if (!isOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 60);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOpen, onClose]);

  const handlePhoneChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, "").slice(0, 10);
    setPhone(digitsOnly);
    if (errorMsg) setErrorMsg(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setErrorMsg("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    setErrorMsg(null);
    setSubmitted(true);
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className={styles.overlay}
          data-lenis-prevent="true"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descId}
        >
          <motion.div
            className={styles.backdrop}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: reduced ? 0 : duration.base, ease: ease.out }}
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            className={styles.panel}
            initial={reduced ? false : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: reduced ? 0 : duration.moderate, ease: ease.out }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.sheetHandle} aria-hidden="true" />

            <header className={styles.header} data-booking-header>
              <div className={styles.headerCopy}>
                <h2 id={titleId} className={styles.title}>
                  {submitted ? "Callback Request Received" : "Request a Call Back"}
                </h2>
                <p id={descId} className={styles.subtitle}>
                  {submitted
                    ? "Our NABL-accredited diagnostics desk will reach out within 15 minutes."
                    : "Share your details and our diagnostics team will call you to schedule your test or home sample collection."}
                </p>
              </div>
              <button
                type="button"
                className={closeStyles.modalControl}
                onClick={onClose}
                aria-label="Close callback request form"
              >
                <X aria-hidden="true" />
              </button>
            </header>

            <div className={styles.body}>
              {submitted ? (
                <div className={styles.successState} role="status" aria-live="polite">
                  <div className={styles.successBadge} aria-hidden="true">
                    <Check size={24} strokeWidth={2.5} />
                  </div>
                  <p className={styles.successLead}>
                    Thank you, <strong>{fullName.trim()}</strong>.
                  </p>
                  <dl className={styles.summaryList}>
                    <div className={styles.summaryRow}>
                      <dt>Mobile</dt>
                      <dd>+91 {phone}</dd>
                    </div>
                    <div className={styles.summaryRow}>
                      <dt>City</dt>
                      <dd>{city}</dd>
                    </div>
                    {testName.trim() && (
                      <div className={styles.summaryRow}>
                        <dt>Test / Scan</dt>
                        <dd>{testName.trim()}</dd>
                      </div>
                    )}
                    <div className={styles.summaryRow}>
                      <dt>Preference</dt>
                      <dd>
                        {collectionMode === "home"
                          ? "Home Sample Collection"
                          : "Visit Diagnostic Centre"}
                      </dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    className={styles.doneBtn}
                    onClick={onClose}
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className={styles.form} noValidate>
                  {defaultTestName && (
                    <div className={styles.contextPill}>
                      <FlaskConical size={16} className={styles.contextIcon} aria-hidden="true" />
                      <span>
                        Enquiring for: <strong>{defaultTestName}</strong>
                      </span>
                    </div>
                  )}

                  <div className={styles.fieldGroup}>
                    <label htmlFor={nameId} className={styles.label}>
                      Full Name <span className={styles.required} aria-hidden="true">*</span>
                    </label>
                    <input
                      ref={nameInputRef}
                      id={nameId}
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter patient or caller name"
                      className={styles.input}
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      required
                    />
                  </div>

                  <div className={styles.fieldRow}>
                    <div className={styles.fieldGroup}>
                      <label htmlFor={phoneId} className={styles.label}>
                        Mobile Number <span className={styles.required} aria-hidden="true">*</span>
                      </label>
                      <div className={styles.phoneInputWrap}>
                        <span className={styles.phonePrefix} aria-hidden="true">+91</span>
                        <input
                          id={phoneId}
                          name="phone"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel-national"
                          placeholder="10-digit mobile number"
                          className={styles.phoneInput}
                          value={phone}
                          onChange={(e) => handlePhoneChange(e.target.value)}
                          maxLength={10}
                          required
                        />
                      </div>
                    </div>

                    <div className={styles.fieldGroup}>
                      <label htmlFor={cityId} className={styles.label}>
                        City <span className={styles.required} aria-hidden="true">*</span>
                      </label>
                      <div className={styles.selectWrap}>
                        <select
                          id={cityId}
                          name="city"
                          className={styles.select}
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                        >
                          {NH_DIAGNOSTIC_CITIES.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={16} className={styles.selectChevron} aria-hidden="true" />
                      </div>
                    </div>
                  </div>

                  {!defaultTestName && (
                    <div className={styles.fieldGroup}>
                      <label htmlFor={testId} className={styles.label}>
                        Test or Scan Needed <span className={styles.optional}>(optional)</span>
                      </label>
                      <input
                        id={testId}
                        name="testName"
                        type="text"
                        placeholder="e.g. MRI Brain, Chest X-Ray, Full Blood Panel"
                        className={styles.input}
                        value={testName}
                        onChange={(e) => setTestName(e.target.value)}
                      />
                    </div>
                  )}

                  <fieldset className={styles.modeFieldset}>
                    <legend className={styles.label}>Preferred Option</legend>
                    <div className={styles.modeToggle} role="radiogroup" aria-label="Preferred sample collection option">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={collectionMode === "home"}
                        className={`${styles.modeOption} ${collectionMode === "home" ? styles.modeOptionActive : ""}`}
                        onClick={() => setCollectionMode("home")}
                      >
                        Home Sample Collection
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={collectionMode === "centre"}
                        className={`${styles.modeOption} ${collectionMode === "centre" ? styles.modeOptionActive : ""}`}
                        onClick={() => setCollectionMode("centre")}
                      >
                        Visit Diagnostic Centre
                      </button>
                    </div>
                  </fieldset>

                  {errorMsg && (
                    <p className={styles.errorText} role="alert">
                      {errorMsg}
                    </p>
                  )}

                  <button type="submit" className={styles.submitBtn}>
                    Request a Call Back
                  </button>

                  <p className={styles.helperNote}>
                    Need immediate help? Call our toll-free diagnostics helpline at{" "}
                    <a href={NH_HELPLINE.href} className={styles.helplineLink}>
                      {NH_HELPLINE.number}
                    </a>
                    .
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
