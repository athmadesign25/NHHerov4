"use client";

import React, { useState, useEffect, useRef, useId } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronDown, Mail, Smartphone, ArrowLeft } from "lucide-react";
import { setDemoSession } from "./demo-session";
import styles from "./LoginModal.module.css";
import Image from "next/image";
import { normalizeAuthIdentity, isValidVerificationCode, type AuthIdentity } from "@/features/booking/design15/auth";
import { DESIGN_PREVIEW_ENABLED } from "@/features/design-preview/designVariants";
import { acquireInertLease } from "@/lib/inertLease";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess?: (identity?: AuthIdentity) => void;
  /** Opt-in keyboard/modal behaviour for the Design 3 preview. */
  manageFocus?: boolean;
  purpose?: "booking" | "history";
  /** Accept any complete OTP only in explicitly opted-in design previews. */
  previewOtp?: boolean;
}

export default function LoginModal({ isOpen, onClose, onLoginSuccess, manageFocus = false, purpose = "booking", previewOtp = false }: LoginModalProps) {
  const acceptsPreviewOtp = DESIGN_PREVIEW_ENABLED && previewOtp;
  const [activeTab, setActiveTab] = useState<"mobile" | "email">("mobile");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [mobileNumber, setMobileNumber] = useState("");
  const [mobileError, setMobileError] = useState(false);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState(false);
  const [codeError, setCodeError] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsError, setTermsError] = useState(false);
  const termsId = useId();
  const termsRef = useRef<HTMLInputElement>(null);
  const requireTerms = () => {
    if (termsAccepted) return true;
    setTermsError(true);
    termsRef.current?.focus();
    return false;
  };
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [mounted, setMounted] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const verified = useRef(false);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (isOpen && step === "otp") otpRefs.current[0]?.focus();
  }, [isOpen, step]);

  useEffect(() => {
    if (!manageFocus || !isOpen || !mounted || !modalRef.current) return;
    const modal = modalRef.current;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const background = Array.from(document.body.children).filter((element): element is HTMLElement => element instanceof HTMLElement && !element.contains(modal));
    const releaseBackground = acquireInertLease(background);
    const focusable = () => Array.from(modal.querySelectorAll<HTMLElement>('button, input, select, a[href], [tabindex]'))
      .filter((element) => element.tabIndex >= 0 && !element.matches(':disabled') && element.getClientRects().length > 0);
    (modal.querySelector<HTMLInputElement>('input') ?? focusable()[0])?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); closeRef.current(); }
      if (event.key !== 'Tab') return;
      const elements = focusable();
      const first = elements[0]; const last = elements.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    modal.addEventListener('keydown', onKey);
    return () => {
      modal.removeEventListener('keydown', onKey);
      releaseBackground();
      trigger?.focus({ preventScroll: true });
    };
  }, [manageFocus, isOpen, mounted]);

  const handleContinue = () => {
    if (activeTab === "mobile" && !normalizeAuthIdentity("mobile", mobileNumber)) {
      setMobileError(true);
      return;
    }
    if (activeTab === "email" && !normalizeAuthIdentity("email", email)) {
      setEmailError(true);
      return;
    }
    if (requireTerms()) setStep("otp");
  };

  const completeLogin = () => {
    if (verified.current || !requireTerms()) return;
    if (typeof window !== "undefined") {
      try {
        // Keep this tab's login usable even when persistent storage is blocked.
        sessionStorage.setItem("isLoggedIn", "true");
      } catch {
        setCodeError("Sign in couldn’t be completed. Check your browser’s site storage settings and try again.");
        return;
      }
      try {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("userName", "Aditya");
      } catch { /* The current tab is signed in; persistent storage is optional. */ }
      setDemoSession(true);
    }
    verified.current = true;
    if (onLoginSuccess) onLoginSuccess(normalizeAuthIdentity(activeTab, activeTab === "mobile" ? mobileNumber : email) ?? undefined);
    onClose();
  };

  const handleVerify = (code = otp.join("")) => {
    if (acceptsPreviewOtp && !/^\d{6}$/.test(code)) {
      setCodeError("Enter all 6 digits of your verification code.");
      return;
    }
    if (!acceptsPreviewOtp && purpose === "history" && !isValidVerificationCode(code)) {
      setCodeError(code.length < 6 ? "Enter all 6 digits of your verification code." : "That code isn’t correct. Check it and try again.");
      return;
    }
    completeLogin();
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value && !/^\d+$/.test(value)) return;
    const digit = value.substring(value.length - 1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    setCodeError("");

    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }

    // Verify only a complete code, without a delayed callback after dismissal.
    if (digit && newOtp.every((d) => d.trim() !== "")) {
      handleVerify(newOtp.join(""));
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === "Enter") {
      handleVerify();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const newOtp = [...otp];
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pasted[i] || "";
    }
    setOtp(newOtp);
    setCodeError("");
    if (pasted.length === 6) {
      handleVerify(pasted);
    } else {
      otpRefs.current[pasted.length]?.focus();
    }
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset modal state when it opens
  useEffect(() => {
    if (isOpen) {
      setStep("phone");
      setTermsAccepted(false);
      setTermsError(false);
      setMobileNumber("");
      setMobileError(false);
      setEmail("");
      setEmailError(false);
      setCodeError("");
      verified.current = false;
      setOtp(["", "", "", "", "", ""]);
      setActiveTab("mobile");
    }
  }, [isOpen]);

  // Prevent body scroll when modal is open and pause the hero background video.
  // Scoped to #hero-section-search-first only — other sections (e.g. HealthPackages) drive
  // their own video play/pause via scroll position and must not be touched here.
  useEffect(() => {
    const videos = document.querySelectorAll<HTMLVideoElement>("#hero-section-search-first video");
    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
      videos.forEach(v => v.pause());
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      videos.forEach(v => v.play().catch(err => console.log("Playback prevented:", err)));
    }

    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      // Only force play on unmount if we were open
      if (isOpen) {
        document.querySelectorAll<HTMLVideoElement>("#hero-section-search-first video").forEach(v => v.play().catch(() => {}));
      }
    };
  }, [isOpen]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          data-lenis-prevent="true"
          style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 9999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px"
        }}>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.4)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
            }}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            ref={modalRef}
            role={manageFocus ? "dialog" : undefined}
            aria-modal={manageFocus ? true : undefined}
            aria-label={manageFocus ? (purpose === "history" ? "Sign in to see previously booked doctors" : "Login or register to book an appointment") : undefined}
            className={`${styles.modalContainer} ${manageFocus ? styles.accessibleDialog : ""}`}
          >
            {/* Image Column */}
            <div className={styles.imageColumn}>
              <Image
                src="/assets/doctor_team.png"
                alt="Narayana Health"
                fill
                style={{ objectFit: "cover", objectPosition: "center" }}
                priority
              />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent)", zIndex: 1 }}></div>
              <div style={{ position: "absolute", bottom: "32px", left: "32px", right: "32px", zIndex: 2, color: "#ffffff" }}>
                <h3 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "8px" }}>World-Class Care, Close to Home.</h3>
                <p style={{ fontSize: "14px", opacity: 0.9, lineHeight: 1.5 }}>Join India&apos;s most trusted healthcare network and manage your health seamlessly.</p>
              </div>
            </div>
          <div className={styles.formColumn}>
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", padding: "24px" }}>
              <button
                onClick={onClose}
                aria-label={manageFocus ? "Close login" : undefined}
                style={{
                  background: "var(--color-bg-alt, #f8fafc)",
                  border: "none",
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "var(--color-text-secondary, #475569)",
                  transition: "background 0.2s"
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = "#e2e8f0"}
                onMouseLeave={(e) => e.currentTarget.style.background = "var(--color-bg-alt, #f8fafc)"}
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className={styles.body}>
              <div style={{ flexShrink: 0, textAlign: "center", marginBottom: "24px" }}>
                <h2 style={{ fontSize: "var(--font-size-xl, 20px)", fontWeight: 700, color: "var(--color-text, #0f172a)", margin: "0 0 8px 0" }}>Login / Register</h2>
                <p style={{ fontSize: "var(--font-size-sm, 14px)", color: "var(--color-text-secondary, #475569)", margin: 0, lineHeight: 1.5 }}>
                  {purpose === "history" ? "Sign in to see doctors you’ve booked before." : "Sign in to manage appointments, access reports, and stay connected with your doctors."}
                </p>
              </div>

              <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: step === "otp" ? "space-between" : "flex-start" }}>
              {step === "phone" ? (
                <>
              {/* Tabs */}
              <div style={{ display: "flex", background: "#F1F5F9", borderRadius: 24, padding: "4px", gap: "4px", marginBottom: "24px" }}>
                <button
                  onClick={() => setActiveTab("mobile")}
                  style={{
                    position: "relative",
                    flex: 1,
                    padding: "6px 16px",
                    borderRadius: "20px",
                    border: "none",
                    background: "transparent",
                    color: activeTab === "mobile" ? "var(--color-emergency)" : "var(--color-text-secondary)",
                    fontWeight: activeTab === "mobile" ? 600 : 500,
                    fontSize: "var(--font-size-sm, 14px)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    outline: "none"
                  }}
                >
                  {activeTab === "mobile" && (
                    <motion.div
                      layoutId="loginToggle"
                      style={{ position: "absolute", inset: 0, background: "#ffffff", borderRadius: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.1)", zIndex: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: "8px" }}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                      <path d="M10.5 18.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                      <path fillRule="evenodd" d="M8.625.75A3.375 3.375 0 0 0 5.25 4.125v15.75a3.375 3.375 0 0 0 3.375 3.375h6.75a3.375 3.375 0 0 0 3.375-3.375V4.125A3.375 3.375 0 0 0 15.375.75h-6.75ZM7.5 4.125C7.5 3.504 8.004 3 8.625 3H9.75v.375c0 .621.504 1.125 1.125 1.125h2.25c.621 0 1.125-.504 1.125-1.125V3h1.125c.621 0 1.125.504 1.125 1.125v15.75c0 .621-.504 1.125-1.125 1.125h-6.75A1.125 1.125 0 0 1 7.5 19.875V4.125Z" clipRule="evenodd" />
                    </svg> Mobile
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab("email")}
                  style={{
                    position: "relative",
                    flex: 1,
                    padding: "6px 16px",
                    borderRadius: "20px",
                    border: "none",
                    background: "transparent",
                    color: activeTab === "email" ? "var(--color-emergency)" : "var(--color-text-secondary)",
                    fontWeight: activeTab === "email" ? 600 : 500,
                    fontSize: "var(--font-size-sm, 14px)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    outline: "none"
                  }}
                >
                  {activeTab === "email" && (
                    <motion.div
                      layoutId="loginToggle"
                      style={{ position: "absolute", inset: 0, background: "#ffffff", borderRadius: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.1)", zIndex: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: "8px" }}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                      <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z" />
                      <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" />
                    </svg> Email
                  </span>
                </button>
              </div>

              {/* Form Fields */}
              <div style={{ marginBottom: "24px" }}>
                {activeTab === "mobile" ? (
                  <div>
                    <label style={{ display: "block", fontSize: "var(--font-size-sm, 14px)", fontWeight: 600, color: "var(--color-text, #0f172a)", marginBottom: "8px" }}>Mobile Number</label>
                    <div style={{ display: "flex", gap: "12px" }}>
                      {/* Country Code */}
                      <div style={{ position: "relative", width: "100px", flexShrink: 0 }}>
                        <select
                          className={styles.countrySelect}
                          aria-label="Country calling code"
                          defaultValue="+91"
                        >
                          <option value="+91">🇮🇳 +91</option>
                          <option value="+880">🇧🇩 +880</option>
                        </select>
                        <div style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "var(--color-text-secondary, #475569)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <ChevronDown size={16} />
                        </div>
                      </div>

                      {/* Phone Input */}
                      <input
                        type="tel"
                        aria-label={manageFocus ? "Mobile number" : undefined}
                        maxLength={10}
                        placeholder="Enter your mobile number"
                        value={mobileNumber}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '').substring(0, 10);
                          setMobileNumber(val);
                          setMobileError(false);
                        }}
                        style={{
                          flex: 1,
                          padding: "14px 16px",
                          borderRadius: "100px",
                          border: `1.5px solid ${mobileError ? "var(--color-emergency)" : "var(--color-border, #e2e8f0)"}`,
                          background: "#ffffff",
                          fontSize: "var(--font-size-base, 16px)",
                          color: "var(--color-text, #0f172a)",
                          outline: "none"
                        }}
                        onFocus={(e) => e.target.style.borderColor = mobileError ? "var(--color-emergency)" : "var(--color-primary)"}
                        onBlur={(e) => e.target.style.borderColor = mobileError ? "var(--color-emergency)" : "var(--color-border)"}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleContinue();
                          }
                        }}
                      />
                    </div>
                    {mobileError && (
                      <div style={{ color: "var(--color-emergency)", fontSize: "12px", fontWeight: 500, marginTop: "8px", marginLeft: "108px" }}>
                        Please enter a valid 10-digit mobile number.
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <label style={{ display: "block", fontSize: "var(--font-size-sm, 14px)", fontWeight: 600, color: "var(--color-text, #0f172a)", marginBottom: "8px" }}>Email ID</label>
                    <input
                      type="email"
                      aria-label={manageFocus ? "Email address" : undefined}
                      value={email}
                      maxLength={160}
                      aria-invalid={emailError}
                      autoComplete="email"
                      onChange={(event) => { setEmail(event.target.value); setEmailError(false); }}
                      onKeyDown={(event) => { if (event.key === "Enter") handleContinue(); }}
                      placeholder="Enter your email address"
                      style={{
                        width: "100%",
                        padding: "14px 16px",
                        borderRadius: "100px",
                        border: "1.5px solid var(--color-border, #e2e8f0)",
                        background: "#ffffff",
                        fontSize: "var(--font-size-base, 16px)",
                        color: "var(--color-text, #0f172a)",
                        outline: "none"
                      }}
                    />
                    {emailError && <p className={styles.inputError} role="alert">Enter a valid email address.</p>}
                  </div>
                )}
              </div>

              <div className={styles.termsGroup}>
                <div className={styles.termsRow}>
                  <input ref={termsRef} id={termsId} type="checkbox" required checked={termsAccepted} aria-invalid={termsError} aria-describedby={termsError ? `${termsId}-error` : undefined} onChange={event => { setTermsAccepted(event.target.checked); setTermsError(false); }} />
                  <label htmlFor={termsId}>I agree to the <a href="https://www.narayanahealth.org/terms-of-use" target="_blank" rel="noopener noreferrer">Terms of Use<span className={styles.srOnly}> (opens in a new tab)</span></a>.</label>
                </div>
                {termsError && <p id={`${termsId}-error`} className={styles.termsError} role="alert">Please agree to the Terms of Use to continue.</p>}
              </div>

              {/* Continue Button */}
              <button
                onClick={handleContinue}
                style={{
                  width: "100%",
                  padding: "14px",
                  background: "var(--color-primary, #034ea2)",
                  color: "#ffffff",
                  fontSize: "var(--font-size-base, 16px)",
                  fontWeight: 700,
                  borderRadius: "100px",
                  border: "none",
                  cursor: "pointer",
                  transition: "background 0.2s"
                }}
              >
                Get OTP
              </button>

              {/* Divider */}
              {purpose !== "history" && <>
              <div style={{ display: "flex", alignItems: "center", margin: "24px 0" }}>
                <div style={{ flex: 1, height: "1px", background: "var(--color-border, #e2e8f0)" }} />
                <span style={{ padding: "0 16px", fontSize: "12px", color: "var(--color-text-secondary, #475569)", fontWeight: 500, textTransform: "uppercase" }}>OR</span>
                <div style={{ flex: 1, height: "1px", background: "var(--color-border, #e2e8f0)" }} />
              </div>

              {/* Google Button */}
              <button
                type="button"
                onClick={completeLogin}
                style={{
                  width: "100%",
                  padding: "14px",
                  background: "#ffffff",
                  border: "1.5px solid var(--color-border, #e2e8f0)",
                  borderRadius: "100px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "12px",
                  cursor: "pointer",
                  fontSize: "var(--font-size-base, 16px)",
                  fontWeight: 600,
                  color: "var(--color-text, #0f172a)",
                  transition: "background 0.2s"
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = "var(--color-bg-alt, #f8fafc)"}
                onMouseLeave={(e) => e.currentTarget.style.background = "#ffffff"}
              >
                <img
                  src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                  alt="Google"
                  style={{ width: "20px", height: "20px" }}
                />
                Sign in with Google
              </button>
              </>}


                </>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "24px", animation: "fadeIn 0.3s ease-in-out", height: "100%", justifyContent: "space-between" }}>
                  <div style={{ marginTop: "32px" }}>
                    <label style={{ display: "block", fontSize: "var(--font-size-sm, 14px)", fontWeight: 500, color: "var(--color-text-secondary, #475569)", marginBottom: "8px", textAlign: "center" }}>
                      Enter the 6-digit OTP sent to <br/>
                      <span style={{ fontWeight: 700, color: "var(--color-text, #0f172a)" }}>{activeTab === "mobile" ? mobileNumber : email}</span>
                      <button onClick={() => { setStep("phone"); setOtp(["", "", "", "", "", ""]); setCodeError(""); }} style={{ background: "none", border: "none", color: "var(--color-primary)", fontSize: "12px", fontWeight: 600, cursor: "pointer", marginLeft: "8px", textDecoration: "underline" }}>Edit</button>
                    </label>
                    <div style={{ display: "flex", gap: "8px", justifyContent: "center", marginTop: "16px" }}>
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <input
                          key={i}
                          ref={(el) => { otpRefs.current[i] = el; }}
                          type="text"
                          aria-label={manageFocus ? `Verification code digit ${i + 1}` : undefined}
                          inputMode="numeric"
                          maxLength={1}
                          value={otp[i]}
                          onChange={(e) => handleOtpChange(i, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(i, e)}
                          onPaste={handleOtpPaste}
                          style={{
                            width: "48px",
                            height: "56px",
                            textAlign: "center",
                            fontSize: "24px",
                            fontWeight: 600,
                            borderRadius: "12px",
                            border: "1.5px solid var(--color-border, #e2e8f0)",
                            background: "#ffffff",
                            color: "var(--color-text, #0f172a)",
                            outline: "none"
                          }}
                          onFocus={(e) => e.target.style.borderColor = "var(--color-primary)"}
                          onBlur={(e) => e.target.style.borderColor = "var(--color-border)"}
                        />
                      ))}
                    </div>
                    {codeError && <p className={styles.inputError} role="alert">{codeError}</p>}
                  </div>
                  <button
                    onClick={() => handleVerify()}
                    disabled={isVerifying}
                    style={{
                      width: "100%",
                      padding: "14px",
                      background: "var(--color-primary, #034ea2)",
                      opacity: isVerifying ? 0.9 : 1,
                      color: "#ffffff",
                      fontSize: "var(--font-size-base, 16px)",
                      fontWeight: 700,
                      borderRadius: "100px",
                      border: "none",
                      cursor: isVerifying ? "progress" : "pointer",
                      transition: "background 0.2s",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      gap: "8px"
                    }}
                  >
                    {isVerifying ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                          style={{ width: 18, height: 18, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%" }}
                        />
                        Verifying...
                      </>
                    ) : (
                      "Verify & Proceed"
                    )}
                  </button>
                </div>
              )}
              </div>

            </div>
            </div>

            </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
