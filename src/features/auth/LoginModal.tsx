"use client";

import SelectionTick from "@/components/ui/SelectionTick";
import BookingActionLabel from "@/features/booking/shared/BookingActionLabel";
import React, { useState, useEffect, useLayoutEffect, useRef, useId } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { duration, ease } from "@/lib/motion";
import { X, ChevronDown } from "lucide-react";
import { isNewPatientDemoSession, setDemoSession } from "./demo-session";
import sheetClose from "@/components/ui/SheetCloseButton.module.css";
import styles from "./LoginModal.module.css";
import filterStyles from "@/app/search/doctors/DoctorFilters.module.css";
import { bookingSheetQuery, useAppointmentSheetViewport } from "@/features/booking/components/useMobileBookingSheet";
import OtpResend from "./OtpResend";
import CountryCodePicker from "@/components/ui/CountryCodePicker";
import Image from "next/image";
import { resetBookingMemberSelection } from "@/features/booking/design20/memberSelection";
import { resetDesign20Drafts } from "@/features/booking/design20/draft";
import { isNewPatientDemoIdentity, normalizeAuthIdentity, isValidVerificationCode, type AuthIdentity } from "@/features/booking/design15/auth";
import { DESIGN_PREVIEW_ENABLED } from "@/features/design-preview/designVariants";
import { acquireInertLease } from "@/lib/inertLease";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExitComplete?: () => void;
  onLoginSuccess?: (identity?: AuthIdentity) => void;
  /** Opt-in keyboard/modal behaviour for the Design 3 preview. */
  manageFocus?: boolean;
  purpose?: "booking" | "history";
  /** Accept any complete OTP only in explicitly opted-in design previews. */
  previewOtp?: boolean;
  sharedBackdrop?: boolean;
  description?: string;
}

export default function LoginModal({ isOpen, onClose, onExitComplete, onLoginSuccess, manageFocus = false, purpose = "booking", previewOtp = false, sharedBackdrop = false, description }: LoginModalProps) {
  const reduced = useReducedMotion();
  const mobile = useAppointmentSheetViewport();
  const acceptsPreviewOtp = DESIGN_PREVIEW_ENABLED && previewOtp;
  const [activeTab, setActiveTab] = useState<"mobile" | "email">("mobile");
  const [step, setStep] = useState<"phone" | "edit" | "otp">("phone");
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
  const layerRef = useRef<HTMLDivElement>(null);
  const identityRef = useRef<HTMLInputElement>(null);
  const verified = useRef(false);
  // Run once per opening, including portals mounted with isOpen already true.
  useLayoutEffect(() => {
    const panel = modalRef.current;
    if (!mounted || !isOpen || !panel || reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sheet = window.matchMedia(bookingSheetQuery).matches;
    const trigger = document.activeElement?.closest("button, a[href], [role=button]");
    const bounds = panel.getBoundingClientRect();
    let transformOrigin = "50% 50%";
    if (!sheet && trigger && !panel.contains(trigger)) {
      const source = trigger.getBoundingClientRect();
      if (source.width && source.height) {
        const x = Math.max(0, Math.min(bounds.width, source.left + source.width / 2 - bounds.left));
        const y = Math.max(0, Math.min(bounds.height, source.top + source.height / 2 - bounds.top));
        transformOrigin = `${x}px ${y}px`;
      }
    }
    const entrance = panel.animate([
      { opacity: sheet ? 1 : 0, transform: sheet ? "translateY(100%)" : "scale(0.94)", transformOrigin },
      { opacity: 1, transform: "none", transformOrigin },
    ], { duration: duration.slow * 1000, easing: `cubic-bezier(${ease.out.join(",")})` });
    return () => entrance.cancel();
  }, [mounted, isOpen, reduced]);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!isOpen) return;
    if (step === "otp") otpRefs.current[0]?.focus();
    if (step === "edit") identityRef.current?.focus();
  }, [isOpen, step]);

  useEffect(() => {
    if (!manageFocus || !isOpen || !mounted || !modalRef.current) return;
    const modal = modalRef.current;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const background = Array.from(document.body.children).filter((element): element is HTMLElement => element instanceof HTMLElement && !element.contains(modal));
    const releaseBackground = acquireInertLease(background);
    const focusable = () => Array.from(modal.querySelectorAll<HTMLElement>('button, input, select, a[href], [tabindex]'))
      .filter((element) => element.tabIndex >= 0 && !element.matches(':disabled') && element.getClientRects().length > 0);
    const initialFocus = window.matchMedia('(pointer: coarse)').matches ? modal : modal.querySelector<HTMLInputElement>('input');
    (initialFocus ?? focusable()[0])?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeRef.current(); }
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
      if (!verified.current && trigger?.isConnected && !trigger.closest("[inert]")) trigger.focus({ preventScroll: true });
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
    const identity = normalizeAuthIdentity(activeTab, activeTab === "mobile" ? mobileNumber : email) ?? undefined;
    const firstMemberDemo = isNewPatientDemoIdentity(identity);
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
        localStorage.setItem("userName", firstMemberDemo ? "Your account" : "Aditya");
      } catch { /* The current tab is signed in; persistent storage is optional. */ }
      const resetTestAccount = firstMemberDemo || isNewPatientDemoSession();
      if (resetTestAccount) resetDesign20Drafts();
      setDemoSession(true, firstMemberDemo);
      if (resetTestAccount) resetBookingMemberSelection();
    }
    verified.current = true;
    if (onLoginSuccess) onLoginSuccess(identity);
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

  // Some mobile keyboards resize only the visual viewport. Keep the footer inside it.
  useEffect(() => {
    const layer = layerRef.current;
    const viewport = window.visualViewport;
    if (!mounted || !isOpen || !layer || !viewport) return;
    const sync = () => {
      layer.style.setProperty("--login-visible-height", viewport.height + "px");
      layer.style.setProperty("--login-visible-top", viewport.offsetTop + "px");
    };
    sync();
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);
    return () => {
      viewport.removeEventListener("resize", sync);
      viewport.removeEventListener("scroll", sync);
    };
  }, [mounted, isOpen]);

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
    if (!isOpen) return;
    const videos = Array.from(document.querySelectorAll<HTMLVideoElement>("#hero-section-search-first video")).filter(video => !video.paused);
    const bodyOverflow = document.body.style.overflow;
    const rootOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    videos.forEach(video => video.pause());
    return () => {
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = rootOverflow;
      videos.forEach(video => video.play().catch(() => {}));
    };
  }, [isOpen]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence onExitComplete={onExitComplete}>
      {isOpen && (
        <div
          data-booking-login={manageFocus && purpose === "booking" || undefined}
          data-lenis-prevent="true"
          ref={layerRef} className={styles.layer} data-login-sheet={mobile || undefined}>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : duration.fast }}
            onClick={onClose}
            className={styles.scrim}
            data-shared-backdrop={sharedBackdrop || undefined}
          />

          {/* Modal */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            exit={mobile ? { y: "100%", transition: { duration: reduced ? 0 : duration.moderate, ease: ease.standard } } : { opacity: 0, transition: { duration: reduced ? 0 : duration.fast } }}
            transition={{ duration: reduced ? 0 : duration.emphasis, ease: ease.out }}
            ref={modalRef} tabIndex={-1}
            role={manageFocus ? "dialog" : undefined}
            aria-modal={manageFocus ? true : undefined}
            aria-label={manageFocus ? (purpose === "history" ? "Sign in to see doctors you’ve consulted before" : "Login or register to book an appointment") : undefined}
            className={`${styles.modalContainer} ${manageFocus ? styles.accessibleDialog : ""}`}
          >
            {/* Image Column */}
            <div className={styles.imageColumn}>
              <Image
                src="/assets/doctor_team.png"
                alt="Narayana Health"
                fill
                priority
              />
              <div className={styles.imageCaption}>
                <h3>World-Class Care, Close to Home.</h3>
                <p>Join India&apos;s most trusted healthcare network and manage your health seamlessly.</p>
              </div>
            </div>
          <div className={styles.formColumn}>
            {/* Header */}
            <header className={styles.header} data-booking-header={mobile ? "sheet" : "modal"}>
              <h2 className={styles.title}>Login / Register</h2>
              <button type="button" className={sheetClose.modalControl} onClick={onClose} aria-label="Close login">
                <X aria-hidden />
              </button>
            </header>

            {/* Body */}
            <div className={styles.body}>
              <div className={styles.intro}>
                <p>
                  {description ?? (purpose === "history" ? "Sign in to see doctors you’ve consulted before." : "Sign in to manage appointments, access reports, and stay connected with your doctors.")}
                </p>
              </div>

              <div key={step} className={styles.stepContent} data-login-step={step}>
              {step !== "otp" ? (
                <>
              {/* Tabs */}
              <div className={styles.methodSwitch}>
                {(["mobile", "email"] as const).map(method => (
                  <button key={method} type="button" aria-pressed={activeTab === method}
                    className={styles.methodOption} onClick={() => setActiveTab(method)}>
                    {activeTab === method && <motion.span layoutId={`${termsId}-method`} className={styles.methodFill}
                      transition={{ duration: reduced ? 0 : duration.base, ease: ease.out }} />}
                    <span>
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
                        {method === "mobile" ? (
                          <>
                            <path d="M10.5 18.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                            <path fillRule="evenodd" d="M8.625.75A3.375 3.375 0 0 0 5.25 4.125v15.75a3.375 3.375 0 0 0 3.375 3.375h6.75a3.375 3.375 0 0 0 3.375-3.375V4.125A3.375 3.375 0 0 0 15.375.75h-6.75ZM7.5 4.125C7.5 3.504 8.004 3 8.625 3H9.75v.375c0 .621.504 1.125 1.125 1.125h2.25c.621 0 1.125-.504 1.125-1.125V3h1.125c.621 0 1.125.504 1.125 1.125v15.75c0 .621-.504 1.125-1.125 1.125h-6.75A1.125 1.125 0 0 1 7.5 19.875V4.125Z" clipRule="evenodd" />
                          </>
                        ) : (
                          <>
                            <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z" />
                            <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" />
                          </>
                        )}
                      </svg>
                      {method === "mobile" ? "Mobile" : "Email"}
                    </span>
                  </button>
                ))}
              </div>

              {/* Form Fields */}
              <div className={styles.identityField}>
                {activeTab === "mobile" ? (
                  <div>
                    <label htmlFor={`${termsId}-identity`}>Mobile Number</label>
                    <div className={styles.phoneRow}>
                      {/* Country Code */}
                      <div className={styles.country}>
                        <CountryCodePicker className={styles.countrySelect} />
                        <ChevronDown aria-hidden />
                      </div>

                      {/* Phone Input */}
                      <input
                        id={`${termsId}-identity`} type="tel" autoComplete="tel-national" ref={identityRef}
                        aria-invalid={mobileError}
                        aria-label={manageFocus ? "Mobile number" : undefined}
                        maxLength={10}
                        placeholder="Enter your mobile number"
                        value={mobileNumber}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '').substring(0, 10);
                          setMobileNumber(val);
                          setMobileError(false);
                        }}

                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleContinue();
                          }
                        }}
                      />
                    </div>
                    {mobileError && (
                      <p role="alert" className={styles.inputError}>Please enter a valid 10-digit mobile number.</p>
                    )}
                  </div>
                ) : (
                  <div>
                    <label htmlFor={`${termsId}-identity`}>Email ID</label>
                    <input
                      id={`${termsId}-identity`} type="email" ref={identityRef}
                      aria-label={manageFocus ? "Email address" : undefined}
                      value={email}
                      maxLength={160}
                      aria-invalid={emailError}
                      autoComplete="email"
                      onChange={(event) => { setEmail(event.target.value); setEmailError(false); }}
                      onKeyDown={(event) => { if (event.key === "Enter") handleContinue(); }}
                      placeholder="Enter your email address"
                    />
                    {emailError && <p className={styles.inputError} role="alert">Enter a valid email address.</p>}
                  </div>
                )}
              </div>

              <div>
                <div className={styles.termsRow}>
                  <span className={`${filterStyles.checkControl} ${styles.termsCheck}`}><input ref={termsRef} id={termsId} type="checkbox" required checked={termsAccepted} aria-invalid={termsError} aria-describedby={termsError ? `${termsId}-error` : undefined} onChange={event => { setTermsAccepted(event.target.checked); setTermsError(false); }} /><SelectionTick selected={termsAccepted} className={filterStyles.checkIcon} /></span>
                  <label htmlFor={termsId}>I have read and agree to the <a href="https://www.narayanahealth.org/terms-of-use" target="_blank" rel="noopener noreferrer">Terms of Use<span className={styles.srOnly}> (opens in a new tab)</span></a> and <a href="https://www.narayanahealth.org/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Notice<span className={styles.srOnly}> (opens in a new tab)</span></a></label>
                </div>
                {termsError && <p id={`${termsId}-error`} className={styles.termsError} role="alert">Please agree to the Terms of Use and Privacy Notice to continue.</p>}
              </div>

              {/* Divider */}
              {purpose !== "history" && activeTab === "email" && <>
              <div className={styles.methodDivider}>OR</div>

              {/* Google Button */}
              <button
                type="button"
                onClick={completeLogin}
                className={styles.googleAction}

              >
                <img
                  src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                  alt=""
                />
                Sign in with Google
              </button>
              </>}

                </>
              ) : (
                <div className={styles.otpContent}>
                  <div className={styles.verification}>
                    <p>
                      Enter the 6-digit OTP sent to <br/>
                      <strong>{activeTab === "mobile" ? mobileNumber : email}</strong>
                      <button onClick={() => { setStep("edit"); setOtp(["", "", "", "", "", ""]); setCodeError(""); }} className={styles.editIdentity}><BookingActionLabel>Edit</BookingActionLabel></button>
                    </p>
                    <div className={styles.digits}>
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <input
                          key={i}
                          ref={(el) => { otpRefs.current[i] = el; }}
                          type="text"
                          aria-invalid={Boolean(codeError)}
                          aria-label={manageFocus ? `Verification code digit ${i + 1}` : undefined}
                          inputMode="numeric"
                          maxLength={1}
                          value={otp[i]}
                          onChange={(e) => handleOtpChange(i, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(i, e)}
                          onPaste={handleOtpPaste}

                        />
                      ))}
                    </div>
                    {codeError && <p className={styles.inputError} role="alert">{codeError}</p>}
                    <OtpResend method={activeTab} onResend={() => { setOtp(["", "", "", "", "", ""]); setCodeError(""); otpRefs.current[0]?.focus(); }} />
                  </div>

                </div>
              )}
              </div>

            </div>
            <footer className={styles.actionFooter} data-login-actions>
              <button type="button" className={styles.primaryAction} onClick={step !== "otp" ? handleContinue : () => handleVerify()} disabled={isVerifying}>
                {isVerifying ? "Verifying…" : step !== "otp" ? "Get OTP" : "Verify & Proceed"}
              </button>
            </footer>
            </div>

            </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
