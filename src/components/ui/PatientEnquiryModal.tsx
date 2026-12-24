"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, Globe2, MessageSquareText, X } from "lucide-react";
import { NH_HELPLINE } from "@/lib/contact";
import { duration, ease } from "@/lib/motion";
import closeStyles from "@/components/ui/SheetCloseButton.module.css";
import styles from "./PatientEnquiryModal.module.css";

type PatientOrigin = "domestic" | "international";

const COUNTRY_OPTIONS = [
  { code: "+91", country: "India" },
  { code: "+880", country: "Bangladesh" },
  { code: "+971", country: "United Arab Emirates" },
  { code: "+968", country: "Oman" },
  { code: "+254", country: "Kenya" },
  { code: "+234", country: "Nigeria" },
  { code: "+964", country: "Iraq" },
  { code: "+94", country: "Sri Lanka" },
  { code: "+977", country: "Nepal" },
  { code: "+44", country: "United Kingdom" },
  { code: "+1", country: "United States / Canada" },
  { code: "+65", country: "Singapore" },
] as const;

export interface PatientEnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Optional procedure, disease, hospital, or CSR initiative context displayed at the top of the form. */
  contextTitle?: string;
  /** Tailors copy for CSR & philanthropic partnership enquiries while keeping the exact same modal UI. */
  variant?: "patient" | "csr";
}

export default function PatientEnquiryModal({
  isOpen,
  onClose,
  contextTitle = "",
  variant = "patient",
}: PatientEnquiryModalProps) {
  const isCsr = variant === "csr";
  const titleId = useId();
  const descId = useId();
  const nameId = useId();
  const phoneId = useId();
  const countryId = useId();
  const emailId = useId();
  const queryId = useId();

  const reduced = useReducedMotion();
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [origin, setOrigin] = useState<PatientOrigin>("domestic");
  const [countryCode, setCountryCode] = useState<string>("+91");
  const [countryName, setCountryName] = useState<string>("India");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [question, setQuestion] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // Reset transient state on open (no personal data persisted in localStorage/cookies).
  useEffect(() => {
    if (!isOpen) return;
    setOrigin("domestic");
    setCountryCode("+91");
    setCountryName("India");
    setFullName("");
    setPhone("");
    setEmail("");
    setQuestion("");
    setErrorMsg(null);
    setSubmitted(false);
  }, [isOpen]);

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

  const handleOriginSwitch = (next: PatientOrigin) => {
    setOrigin(next);
    if (next === "domestic") {
      setCountryCode("+91");
      setCountryName("India");
    } else if (countryCode === "+91") {
      setCountryCode("+880");
      setCountryName("Bangladesh");
    }
    if (errorMsg) setErrorMsg(null);
  };

  const handleCountryChange = (nextCode: string) => {
    setCountryCode(nextCode);
    const matched = COUNTRY_OPTIONS.find((c) => c.code === nextCode);
    if (matched) setCountryName(matched.country);
    if (errorMsg) setErrorMsg(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = fullName.trim();
    const digits = phone.replace(/\D/g, "");

    if (trimmedName.length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (origin === "domestic" && !/^[6-9]\d{9}$/.test(digits)) {
      setErrorMsg("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (origin === "international" && (digits.length < 7 || digits.length > 15)) {
      setErrorMsg("Please enter a valid phone or WhatsApp number (7–15 digits).");
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg("Please enter a valid email address.");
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
                  {submitted
                    ? isCsr
                      ? "CSR Enquiry Received"
                      : "Enquiry Received"
                    : isCsr
                      ? "Connect with CSR Desk"
                      : "Have a Question? Contact Us"}
                </h2>
                <p id={descId} className={styles.subtitle}>
                  {submitted
                    ? isCsr
                      ? "Our Narayana Hrudayalaya Foundation CSR desk will reach out shortly."
                      : "Our patient care & international desk will get back to you within 15 minutes."
                    : isCsr
                      ? "Exploring CSR partnerships, co-funding community health drives, or international philanthropic grants? Share your details to request a call back."
                      : "Not sure which specialist to consult, need a treatment cost estimate, or planning travel from abroad? Request a call back."}
                </p>
              </div>
              <button
                type="button"
                className={closeStyles.modalControl}
                onClick={onClose}
                aria-label="Close enquiry form"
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
                    {contextTitle && (
                      <div className={styles.summaryRow}>
                        <dt>Enquiry for</dt>
                        <dd>{contextTitle}</dd>
                      </div>
                    )}
                    <div className={styles.summaryRow}>
                      <dt>{isCsr ? "Foundation Desk" : "Patient Desk"}</dt>
                      <dd>
                        {origin === "international"
                          ? `International (${countryName})`
                          : isCsr
                            ? "India CSR Desk"
                            : "India Care Desk"}
                      </dd>
                    </div>
                    <div className={styles.summaryRow}>
                      <dt>Phone</dt>
                      <dd>{countryCode} {phone.replace(/\D/g, "")}</dd>
                    </div>
                    {email.trim() && (
                      <div className={styles.summaryRow}>
                        <dt>Email</dt>
                        <dd>{email.trim()}</dd>
                      </div>
                    )}
                  </dl>
                  <button type="button" className={styles.doneBtn} onClick={onClose}>
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className={styles.form} noValidate>
                  {contextTitle && (
                    <div className={styles.contextPill}>
                      <MessageSquareText size={15} className={styles.contextIcon} aria-hidden="true" />
                      <span>
                        Enquiring about: <strong>{contextTitle}</strong>
                      </span>
                    </div>
                  )}

                  {/* Domestic vs International Switch */}
                  <fieldset className={styles.modeFieldset}>
                    <legend className={styles.label}>
                      {isCsr ? "Partner Location" : "Patient Location"}
                    </legend>
                    <div
                      className={styles.modeToggle}
                      role="radiogroup"
                      aria-label={isCsr ? "Partner location type" : "Patient location type"}
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={origin === "domestic"}
                        className={`${styles.modeOption} ${origin === "domestic" ? styles.modeOptionActive : ""}`}
                        onClick={() => handleOriginSwitch("domestic")}
                      >
                        {isCsr ? "India Partner" : "India Patient"}
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={origin === "international"}
                        className={`${styles.modeOption} ${origin === "international" ? styles.modeOptionActive : ""}`}
                        onClick={() => handleOriginSwitch("international")}
                      >
                        <Globe2 size={14} aria-hidden="true" />
                        <span>{isCsr ? "International Partner" : "International Patient"}</span>
                      </button>
                    </div>
                  </fieldset>

                  <div className={styles.fieldGroup}>
                    <label htmlFor={nameId} className={styles.label}>
                      Full Name <span className={styles.required} aria-hidden="true">*</span>
                    </label>
                    <input
                      ref={nameInputRef}
                      id={nameId}
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      placeholder={
                        isCsr ? "Enter your full name or organisation" : "Enter patient or attendee name"
                      }
                      className={styles.input}
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      required
                    />
                  </div>

                  {origin === "international" && (
                    <div className={styles.fieldGroup}>
                      <label htmlFor={countryId} className={styles.label}>
                        Country <span className={styles.required} aria-hidden="true">*</span>
                      </label>
                      <div className={styles.selectWrap}>
                        <select
                          id={countryId}
                          name="country"
                          className={styles.select}
                          value={countryCode}
                          onChange={(e) => handleCountryChange(e.target.value)}
                        >
                          {COUNTRY_OPTIONS.filter((c) => c.code !== "+91").map((item) => (
                            <option key={item.code} value={item.code}>
                              {item.country} ({item.code})
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={16} className={styles.selectChevron} aria-hidden="true" />
                      </div>
                    </div>
                  )}

                  <div className={styles.fieldRow}>
                    <div className={styles.fieldGroup}>
                      <label htmlFor={phoneId} className={styles.label}>
                        {origin === "international" ? "Phone / WhatsApp" : "Mobile Number"}{" "}
                        <span className={styles.required} aria-hidden="true">*</span>
                      </label>
                      <div className={styles.phoneInputWrap}>
                        <span className={styles.phonePrefix} aria-hidden="true">
                          {countryCode}
                        </span>
                        <input
                          id={phoneId}
                          name="phone"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel-national"
                          placeholder={origin === "international" ? "Phone or WhatsApp number" : "10-digit mobile number"}
                          className={styles.phoneInput}
                          value={phone}
                          onChange={(e) => {
                            const maxDigits = origin === "domestic" ? 10 : 15;
                            setPhone(e.target.value.replace(/\D/g, "").slice(0, maxDigits));
                            if (errorMsg) setErrorMsg(null);
                          }}
                          required
                        />
                      </div>
                    </div>

                    <div className={styles.fieldGroup}>
                      <label htmlFor={emailId} className={styles.label}>
                        Email <span className={styles.optional}>(optional)</span>
                      </label>
                      <input
                        id={emailId}
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder={isCsr ? "Work or foundation email" : "For treatment estimate"}
                        className={styles.input}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errorMsg) setErrorMsg(null);
                        }}
                      />
                    </div>
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor={queryId} className={styles.label}>
                      How can we help? <span className={styles.optional}>(optional)</span>
                    </label>
                    <textarea
                      id={queryId}
                      name="question"
                      rows={3}
                      maxLength={1000}
                      placeholder={
                        isCsr
                          ? "Share your CSR partnership interest, focus area, or questions for our Foundation desk..."
                          : "Ask about specialist selection, treatment cost estimate, second opinion, or international medical travel..."
                      }
                      className={styles.textarea}
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                    />
                  </div>

                  {errorMsg && (
                    <p className={styles.errorText} role="alert">
                      {errorMsg}
                    </p>
                  )}

                  <button type="submit" className={styles.submitBtn}>
                    Request a Call Back
                  </button>

                  <p className={styles.helperNote}>
                    Prefer calling directly? Toll-free 24×7 care helpline:{" "}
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
